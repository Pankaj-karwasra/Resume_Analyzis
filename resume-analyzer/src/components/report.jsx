// src/components/report.jsx

import React, { useState } from 'react';
import {
    Container, Box, Typography, Card, CardContent, Grid, Chip, Button,
    Stack, CircularProgress, TextField, Alert, List, ListItem, ListItemIcon, 
    ListItemText, Tabs, Tab, Fade
} from '@mui/material';
import { styled, keyframes } from '@mui/material/styles';
import PersonIcon from '@mui/icons-material/Person';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import AdjustIcon from '@mui/icons-material/Adjust';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import LeaderboardIcon from '@mui/icons-material/Leaderboard';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import MilitaryTechIcon from '@mui/icons-material/MilitaryTech';

// --- (All styled components and result components are unchanged) ---

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
`;

const AnimatedBox = styled(Box)({
    animation: `${fadeIn} 0.5s ease-in-out`,
});

const IconContainer = styled(Box)(({ theme, colorName }) => ({
    display: 'flex', justifyContent: 'center', alignItems: 'center', padding: theme.spacing(1.5),
    borderRadius: '12px',
    backgroundColor: theme.palette[colorName]?.light,
    color: theme.palette[colorName]?.main, marginRight: theme.spacing(2),
}));

const CustomCircularProgress = ({ percentage }) => (
    <Box sx={{ position: 'relative', display: 'inline-flex' }}>
        <CircularProgress variant="determinate" value={100} size={120} thickness={5} sx={{ color: 'grey.300' }} />
        <CircularProgress variant="determinate" value={percentage} size={120} thickness={5} sx={{
            color: 'primary.main', position: 'absolute', left: 0,
            '& .MuiCircularProgress-circle': { strokeLinecap: 'round', transition: 'stroke-dashoffset 0.7s ease-in-out' },
        }} />
        <Box sx={{ top: 0, left: 0, bottom: 0, right: 0, position: 'absolute', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Typography variant="h4" component="div" fontWeight="bold">{`${Math.round(percentage)}%`}</Typography>
        </Box>
    </Box>
);

const Dropzone = styled('label')(({ theme }) => ({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing(4),
    border: `2px dashed ${theme.palette.grey[400]}`,
    borderRadius: theme.shape.borderRadius,
    backgroundColor: theme.palette.grey[50],
    color: theme.palette.text.secondary,
    cursor: 'pointer',
    textAlign: 'center',
    transition: 'background-color 0.3s, border-color 0.3s',
    height: '100%',
    '&:hover': {
        backgroundColor: theme.palette.grey[100],
        borderColor: theme.palette.primary.main,
    },
}));

const RankedResults = ({ rankingData }) => {
    const getFitCategory = (score) => {
        if (score >= 85) return { text: 'Best Fit', color: 'success.main', variant: 'filled' };
        if (score >= 65) return { text: 'Good Fit', color: 'primary.main', variant: 'filled' };
        return { text: 'Needs Review', color: 'warning.main', variant: 'outlined' };
    };

    return (
        <AnimatedBox>
            <Box display="flex" alignItems="center" mb={4}>
                <IconContainer colorName="secondary"><LeaderboardIcon /></IconContainer>
                <Typography variant="h4" component="h2" fontWeight="bold">Candidate Ranking</Typography>
            </Box>
            <Grid container spacing={4}>
                {rankingData.sort((a, b) => a.rank - b.rank).map((candidate) => {
                    const fit = getFitCategory(candidate.matchScore);
                    return (
                        <Grid item xs={12} md={6} key={candidate.rank}>
                            <Fade in={true} timeout={500 * candidate.rank}>
                                <Card sx={{ height: '100%', borderRadius: 4, boxShadow: 'rgba(149, 157, 165, 0.1) 0px 8px 24px', transition: 'transform 0.3s, box-shadow 0.3s', '&:hover': { transform: 'translateY(-5px)', boxShadow: 'rgba(149, 157, 165, 0.2) 0px 8px 24px' } }}>
                                    <CardContent sx={{ flexGrow: 1, p: 3 }}>
                                        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
                                            <Box>
                                                <Typography variant="h5" fontWeight="bold">Rank #{candidate.rank}</Typography>
                                                <Typography variant="body2" color="text.secondary" noWrap>{candidate.fileName}</Typography>
                                            </Box>
                                            {candidate.rank === 1 ? (
                                                <Chip icon={<MilitaryTechIcon />} label="Top Candidate" color="success" />
                                            ) : (
                                                <Chip label={fit.text} sx={{ backgroundColor: fit.variant === 'filled' ? fit.color : 'transparent', color: fit.variant === 'filled' ? '#fff' : fit.color, borderColor: fit.color }} variant={fit.variant} />
                                            )}
                                        </Stack>
                                        <Typography variant="subtitle1" color="text.secondary" mb={2}>Overall Match: <strong>{candidate.matchScore}%</strong></Typography>
                                        <Typography variant="subtitle1" fontWeight="bold" mt={3} mb={1}>Strengths</Typography>
                                        <List dense disablePadding>{candidate.strengths.slice(0, 2).map((s, i) => (<ListItem key={i} disableGutters><ListItemIcon sx={{ minWidth: 32 }}><CheckCircleIcon color="success" fontSize="small" /></ListItemIcon><ListItemText primary={s} primaryTypographyProps={{ variant: 'body2' }} /></ListItem>))}</List>
                                        <Typography variant="subtitle1" fontWeight="bold" mt={2} mb={1}>Weaknesses</Typography>
                                        <List dense disablePadding>{candidate.weaknesses.slice(0, 2).map((w, i) => (<ListItem key={i} disableGutters><ListItemIcon sx={{ minWidth: 32 }}><CancelIcon color="error" fontSize="small" /></ListItemIcon><ListItemText primary={w} primaryTypographyProps={{ variant: 'body2' }} /></ListItem>))}</List>
                                        <Typography variant="subtitle1" fontWeight="bold" mt={2} mb={1}>Justification</Typography>
                                        <Typography variant="body2" color="text.secondary" fontStyle="italic">"{candidate.justification}"</Typography>
                                    </CardContent>
                                </Card>
                            </Fade>
                        </Grid>
                    );
                })}
            </Grid>
        </AnimatedBox>
    );
};

const SingleResult = ({ resumeData }) => {
    const getMatchText = (score) => score >= 80 ? 'Excellent Match' : score >= 60 ? 'Good Match' : 'Fair Match';
    return (
        <AnimatedBox>
        <Grid container spacing={4}>
            {[
                { title: 'Summary', icon: <PersonIcon />, color: 'primary', content: <Typography variant="body1" color="text.secondary">{resumeData.summary}</Typography> },
                { title: 'Extracted Skills', icon: <EmojiEventsIcon />, color: 'success', content: <Box display="flex" flexWrap="wrap" gap={1}>{resumeData.skills.map((skill, i) => (<Chip key={i} label={skill} />))}</Box> },
                { title: 'Match Score', icon: <AdjustIcon />, color: 'secondary', content: <><Box display="flex" flexDirection="column" alignItems="center"><CustomCircularProgress percentage={resumeData.matchScore} /><Typography variant="h6" mt={2}>{getMatchText(resumeData.matchScore)}</Typography></Box>{resumeData.matchBreakdown && (<Box sx={{ bgcolor: 'grey.50', borderRadius: 2, p: 2, mt: 3 }}><Typography variant="body2" fontWeight="medium" mb={1}>Breakdown</Typography><Stack spacing={0.5}><Box display="flex" justifyContent="space-between"><Typography variant="body2" color="text.secondary">Skills</Typography><Typography variant="body2" fontWeight="medium">{resumeData.matchBreakdown.skills}%</Typography></Box><Box display="flex" justifyContent="space-between"><Typography variant="body2" color="text.secondary">Experience</Typography><Typography variant="body2" fontWeight="medium">{resumeData.matchBreakdown.experience}%</Typography></Box><Box display="flex" justifyContent="space-between"><Typography variant="body2" color="text.secondary">Requirements</Typography><Typography variant="body2" fontWeight="medium">{resumeData.matchBreakdown.requirements}%</Typography></Box></Stack></Box>)}</> },
            ].map((item, index) => (
                <Grid item xs={12} md={index === 2 ? 12 : 6} lg={4} key={item.title}>
                    <Fade in={true} timeout={500 * (index + 1)}>
                        <Card sx={{ height: '100%', borderRadius: 4, p: 1, boxShadow: 'rgba(149, 157, 165, 0.1) 0px 8px 24px' }}>
                            <CardContent>
                                <Box display="flex" alignItems="center" mb={2}><IconContainer colorName={item.color}>{item.icon}</IconContainer><Typography variant="h5" fontWeight="bold">{item.title}</Typography></Box>
                                {item.content}
                            </CardContent>
                        </Card>
                    </Fade>
                </Grid>
            ))}
            <Grid item xs={12}>
                <Fade in={true} timeout={2000}>
                    <Card sx={{ borderRadius: 4, p: 1, boxShadow: 'rgba(149, 157, 165, 0.1) 0px 8px 24px' }}>
                        <CardContent>
                            <Box display="flex" alignItems="center" mb={2}><IconContainer colorName="warning"><LightbulbIcon /></IconContainer><Typography variant="h5" fontWeight="bold">Improvement Suggestions</Typography></Box>
                            <List>{resumeData.suggestions.map((s, i) => (<ListItem key={i}><ListItemIcon sx={{ minWidth: 32 }}><LightbulbIcon color="warning" fontSize="small" /></ListItemIcon><ListItemText primary={s} /></ListItem>))}</List>
                        </CardContent>
                    </Card>
                </Fade>
            </Grid>
        </Grid>
        </AnimatedBox>
    );
};


// --- Main Analyzer Component ---
const ResumeAnalyzer = () => {
    const [analysisMode, setAnalysisMode] = useState('single'); 
    const [resumeFiles, setResumeFiles] = useState([]);
    const [jobDescription, setJobDescription] = useState('');
    const [analysisData, setAnalysisData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleModeChange = (event, newMode) => {
        if (newMode !== null) { setAnalysisMode(newMode); resetAnalyzer(); }
    };

    const handleFileChange = (event) => {
        if (event.target.files) {
            setResumeFiles(analysisMode === 'single' ? Array.from(event.target.files).slice(0, 1) : Array.from(event.target.files));
        }
    };

    const handleAnalyze = async () => {
        if (resumeFiles.length === 0 || !jobDescription) return;
        setLoading(true); setError(null); setAnalysisData(null);
        const formData = new FormData();
        resumeFiles.forEach(file => formData.append('resumeFiles', file));
        formData.append('jobDescription', jobDescription);
        try {
            const response = await fetch('http://127.0.0.1:8000/api/resume/', { method: 'POST', body: formData });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || `HTTP error ${response.status}`);
            setAnalysisData(data);
        } catch (e) {
            setError(`Analysis failed: ${e.message}. Please check the server connection and API key.`);
        } finally {
            setLoading(false);
        }
    };

    const resetAnalyzer = () => {
        setResumeFiles([]); setJobDescription(''); setAnalysisData(null); setError(null);
        if (document.getElementById('file-upload-button')) { document.getElementById('file-upload-button').value = ""; }
    };
    
    const renderResults = () => {
        if (!analysisData) return null;
        return analysisData.ranking ? <RankedResults rankingData={analysisData.ranking} /> : <SingleResult resumeData={analysisData} />;
    };

    return (
        <Box sx={{ bgcolor: 'grey.50', minHeight: '100vh', py: { xs: 4, md: 8 } }}>
            <Container maxWidth="lg">
                <Stack alignItems="center" textAlign="center" mb={6}>
                    <Box sx={{ mb: 2, background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)', borderRadius: '50%', p: 1.5, color: 'white', display: 'inline-flex' }}>
                        <LeaderboardIcon fontSize="large" />
                    </Box>
                    <Typography variant="h2" component="h1" fontWeight="bold">AI Resume Analyzer</Typography>
                    <Typography variant="h6" color="text.secondary">Analyze a single candidate or rank multiple candidates against a job description.</Typography>
                </Stack>

                {loading ? (
                    <Stack alignItems="center" spacing={2} my={10}>
                        <CircularProgress size={60} />
                        <Typography variant="h6">Analyzing {resumeFiles.length > 1 ? `${resumeFiles.length} Resumes` : 'Resume'}...</Typography>
                        <Typography color="text.secondary">This may take a moment.</Typography>
                    </Stack>
                ) : analysisData ? (
                    <>
                        {renderResults()}
                        <Stack direction="row" justifyContent="center" mt={8}>
                            <Button variant="outlined" size="large" onClick={resetAnalyzer} sx={{ borderRadius: '50px', px: 4 }}>Start New Analysis</Button>
                        </Stack>
                    </>
                ) : (
                    <AnimatedBox>
                        {/* --- NEW IMPROVED LAYOUT STARTS HERE --- */}
                        <Stack spacing={4}>
                            <Card sx={{ p: { xs: 2, sm: 2 }, borderRadius: 4, boxShadow: 'rgba(149, 157, 165, 0.1) 0px 8px 24px', bgcolor: 'grey.100' }}>
                                <Tabs value={analysisMode} onChange={handleModeChange} centered variant="fullWidth">
                                    <Tab label="Single Resume Analysis" value="single" />
                                    <Tab label="Multiple Candidate Ranking" value="multiple" />
                                </Tabs>
                            </Card>

                            <Grid container spacing={{ xs: 2, md: 4 }} alignItems="stretch">
                                {/* Column 1: File Upload */}
                                <Grid item xs={12} md={6}>
                                    <Card sx={{ p: 3, borderRadius: 4, height: '100%', boxShadow: 'rgba(149, 157, 165, 0.1) 0px 8px 24px' }}>
                                        <Stack spacing={2} height="100%">
                                            <Typography variant="h6" fontWeight="bold">Step 1: Upload Resumes</Typography>
                                            <Box flexGrow={1}>
                                                <Dropzone>
                                                    <input id="file-upload-button" type="file" accept="application/pdf" multiple={analysisMode === 'multiple'} hidden onChange={handleFileChange} />
                                                    <UploadFileIcon sx={{ fontSize: 48, mb: 1, color: 'grey.500' }} />
                                                    <Typography><strong>Click to browse</strong> or drag and drop</Typography>
                                                    <Typography variant="body2">{analysisMode === 'single' ? 'Upload one PDF file' : 'Upload multiple PDF files'}</Typography>
                                                </Dropzone>
                                            </Box>
                                            {resumeFiles.length > 0 && (
                                                <Box>
                                                    <Typography variant="subtitle2" gutterBottom>Selected files ({resumeFiles.length}):</Typography>
                                                    <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                                                        {resumeFiles.map(f => <Chip key={f.name} label={f.name} onDelete={() => setResumeFiles(files => files.filter(file => file.name !== f.name))} />)}
                                                    </Stack>
                                                </Box>
                                            )}
                                        </Stack>
                                    </Card>
                                </Grid>

                                {/* Column 2: Job Description */}
                                <Grid item xs={12} md={6}>
                                    <Card sx={{ p: 3, borderRadius: 4, height: '100%', boxShadow: 'rgba(149, 157, 165, 0.1) 0px 8px 24px' }}>
                                        <Stack spacing={2} height="100%">
                                            <Typography variant="h6" fontWeight="bold">Step 2: Add Job Description</Typography>
                                            <TextField 
                                                label="Paste Job Description Here" 
                                                multiline 
                                                variant="outlined" 
                                                fullWidth 
                                                value={jobDescription} 
                                                onChange={(e) => setJobDescription(e.target.value)}
                                                sx={{ flexGrow: 1, '& .MuiOutlinedInput-root': { height: '100%' } }}
                                                rows={10}
                                            />
                                        </Stack>
                                    </Card>
                                </Grid>
                            </Grid>

                            {/* Centered Action Button */}
                            <Box sx={{ textAlign: 'center', pt: 2 }}>
                                <Button 
                                    variant="contained" 
                                    size="large" 
                                    onClick={handleAnalyze} 
                                    disabled={resumeFiles.length === 0 || !jobDescription} 
                                    sx={{ px: 5, py: 1.5, borderRadius: '50px', boxShadow: '0 4px 12px 0 rgba(33, 150, 243, 0.4)' }}
                                >
                                    {analysisMode === 'single' ? 'Analyze Resume' : `Rank ${resumeFiles.length} Resumes`}
                                </Button>
                            </Box>
                        </Stack>
                         {/* --- NEW IMPROVED LAYOUT ENDS HERE --- */}
                    </AnimatedBox>
                )}
                {error && <Alert severity="error" sx={{ mt: 4, borderRadius: 3 }}>{error}</Alert>}
            </Container>  
        </Box>
    );
};

export default ResumeAnalyzer;