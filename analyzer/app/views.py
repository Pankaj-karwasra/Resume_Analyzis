import requests
import json
import fitz  
from django.conf import settings
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status


# Get prompt for single resume analysis
def get_single_resume_prompt(resume_text, job_description):
    return (
        f"You are a precise technical recruiting analyst. Your task is to analyze the provided resume against the job description and return a single, well-formed JSON object. "
        f"The JSON object must contain these exact keys: 'summary', 'skills', 'matchScore', 'suggestions', and 'matchBreakdown'.\n\n"
        f"RULE 1 (Core Mismatch): If the core technology in the resume (e.g., Python/Django) is fundamentally different from the job's core requirement (e.g., Node.js/Express.js), the 'matchScore' and all 'matchBreakdown' scores MUST be low (below 40). The analysis must state this mismatch clearly.\n\n"
        f"RULE 2 (Logical Consistency): The main 'matchScore' MUST be the weighted average of the 'matchBreakdown' scores (skills, experience, requirements). These numbers must be mathematically consistent and believable.\n\n"
        f"Resume: \"{resume_text}\"\n\n"
        f"Job Description: \"{job_description}\"\n\n"
        f"Respond ONLY with a single JSON object in the following format: "
        f'''{{"summary": "A brief analysis...", "skills": ["skill1", "skill2"], "matchScore": 75, "suggestions": ["Actionable suggestion 1..."], "matchBreakdown": {{"skills": 80, "experience": 70, "requirements": 75}}}}'''
    )



# Get prompt for multiple resume ranking
def get_multiple_resume_prompt(resumes_json, job_description):
    return (
        f"You are an expert technical recruiter tasked with ranking multiple resumes against a single job description. Your analysis must be objective and strictly follow the output format.\n\n"
        f"Job Description: \"{job_description}\"\n\n"
        f"Resumes Data (JSON format):\n{resumes_json}\n\n"
        f"**Instructions:**\n"
        f"1. **Analyze and Rank:** Evaluate each resume and rank them from best to worst fit.\n"
        f"2. **Provide Justification:** For each resume, highlight its key strengths and weaknesses. Explain concisely why one resume is ranked higher than another.\n"
        f"3. **Output Format:** Respond ONLY with a single JSON object. The root object must have a single key 'ranking' which is a list of objects. Each object MUST contain these keys: 'rank', 'fileName', 'matchScore', 'strengths', 'weaknesses', and 'justification'.\n\n"
        f"**Example JSON Output Format:**\n"
        f'''{{
            "ranking": [
                {{"rank": 1, "fileName": "candidate_a.pdf", "matchScore": 92, "strengths": ["Excellent match for required skills."], "weaknesses": ["Lacks experience with cloud tools."], "justification": "Ranked highest due to direct alignment of core skills."}},
                {{"rank": 2, "fileName": "candidate_b.pdf", "matchScore": 75, "strengths": ["Solid backend experience."], "weaknesses": ["Primary experience is in a different language."], "justification": "Ranked lower due to a mismatch in the primary language."}}
            ]
        }}'''
    )


# Analyze resumes view
@api_view(['POST'])
def analyze_resume(request):
    GOOGLE_API_KEY = settings.GOOGLE_API_KEY
    if not GOOGLE_API_KEY or GOOGLE_API_KEY == "YOUR_GOOGLE_GEMINI_API_KEY":
        return Response({"error": "Google API key is not configured in settings.py."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    job_description = request.data.get('jobDescription', '')
    resume_files = request.FILES.getlist('resumeFiles')

    if not resume_files:
        return Response({"error": "At least one resume file is required."}, status=status.HTTP_400_BAD_REQUEST)
    
    resume_data_list = []
    for resume_file in resume_files:
        try:
            if resume_file.name.lower().endswith('.pdf'):
                doc = fitz.open(stream=resume_file.read(), filetype="pdf")
                text = "".join(page.get_text() for page in doc)
                resume_data_list.append({"fileName": resume_file.name, "text": text})
            else:
                continue 
        except Exception as e:
            return Response({"error": f"Failed to process file {resume_file.name}: {e}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    if not resume_data_list:
        return Response({"error": "No valid PDF files were found to process."}, status=status.HTTP_400_BAD_REQUEST)

    if len(resume_data_list) == 1:
        prompt = get_single_resume_prompt(resume_data_list[0]['text'], job_description)
    else:
        resumes_json_str = json.dumps(resume_data_list, indent=2)
        prompt = get_multiple_resume_prompt(resumes_json_str, job_description)

    api_url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={GOOGLE_API_KEY}"
    payload = {"contents": [{"parts": [{"text": prompt}]}]}
    headers = {"Content-Type": "application/json"}

    try:
        response = requests.post(api_url, headers=headers, json=payload, timeout=90)
        response.raise_for_status()
        gemini_response = response.json()
        
        if 'candidates' in gemini_response and gemini_response['candidates']:
            candidate = gemini_response['candidates'][0]
            if 'content' in candidate and 'parts' in candidate['content'] and candidate['content']['parts']:
                text_response = candidate['content']['parts'][0]['text']
                
                try:
                    if text_response.strip().startswith('```json'):
                        text_response = text_response.strip()[7:-4].strip()
                    
                    analysis_data = json.loads(text_response)
                    return Response(analysis_data, status=status.HTTP_200_OK)
                except json.JSONDecodeError:
                    return Response({"error": "Failed to parse API response as JSON. Received: " + text_response}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
        return Response({"error": "API response was blocked or empty.", "details": gemini_response}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    except requests.exceptions.RequestException as e:
        return Response({"error": f"API request failed: {e}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)