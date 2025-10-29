import React, { useState, useRef } from 'react';
import axios from 'axios';
import SignaturePad from 'react-signature-canvas';
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  AppBar,
  Toolbar,
  Typography,
  Container,
  Card,
  CardContent,
  Grid,
  Button,
  TextField,
  Chip,
  CircularProgress,
  Box,
  Skeleton,
  Backdrop,
  Snackbar,
  Alert,
  Paper,
  Divider,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import BackupIcon from '@mui/icons-material/Backup';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DownloadIcon from '@mui/icons-material/Download';
import { motion } from 'framer-motion';

// Create a Material UI theme with the requested primary and accent colors
const theme = createTheme({
  palette: {
    primary: { main: '#1976d2' },  // blue
    secondary: { main: '#ff9800' }, // orange accent
    background: { default: '#f5f7fb' },
  },
});

// Helper component to show the circular match indicator with percentage label
function MatchCircle({ percentage }) {
  const size = 96;
  const thickness = 6;
  return (
    <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center">
      <Box position="relative" display="inline-flex">
        <CircularProgress
          variant="determinate"
          value={percentage}
          size={size}
          thickness={thickness}
          color={percentage >= 60 ? 'primary' : 'secondary'}
        />
        <Box
          top={0}
          left={0}
          bottom={0}
          right={0}
          position="absolute"
          display="flex"
          alignItems="center"
          justifyContent="center"
        >
          <Typography variant="h6" component="div" color="textPrimary">
            {Math.round(percentage)}%
          </Typography>
        </Box>
      </Box>
      <Typography variant="caption" color="textSecondary" sx={{ mt: 1 }}>
        Match
      </Typography>
    </Box>
  );
}

/*
  ResumeMatcher
  - Drag & drop or file picker for resume (.pdf, .docx)
  - TextField for job description
  - Sends FormData to Flask endpoint '/match' using Axios
  - Shows circular progress while waiting
  - Renders results: match percentage, common & missing keywords, summary
*/
export default function ResumeMatcher() {
  const fileInputRef = useRef(null);
  const signaturePadRef = useRef(null);

  // UI state
  const [fileName, setFileName] = useState('No file selected');
  const [resumeFile, setResumeFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [signature, setSignature] = useState('');
  const [signatureError, setSignatureError] = useState(false);

  // Results state
  const [matchPercentage, setMatchPercentage] = useState(null);
  const [commonKeywords, setCommonKeywords] = useState([]);
  const [missingKeywords, setMissingKeywords] = useState([]);
  const [summary, setSummary] = useState('');
  const [error, setError] = useState(null);

  // Drag state to highlight drop area
  const [dragOver, setDragOver] = useState(false);

  // Accepted MIME/file types
  const acceptedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

  function onChooseFileClick() {
    if (fileInputRef.current) fileInputRef.current.click();
  }

  function handleFileSelected(e) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    
    const ext = f.name.split('.').pop().toLowerCase();
    if (!['pdf', 'docx'].includes(ext)) {
      setSnackbar({
        open: true,
        message: 'Please upload only PDF or DOCX files',
        severity: 'error'
      });
      return;
    }

    setResumeFile(f);
    setFileName(f.name);
    setSnackbar({
      open: true,
      message: `File "${f.name}" selected`,
      severity: 'success'
    });
  }

  // Drag & drop handlers
  function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(true);
  }

  function handleDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
  }

  function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    
    const files = e.dataTransfer.files;
    if (files && files[0]) {
      const f = files[0];
      const ext = f.name.split('.').pop().toLowerCase();
      
      if (!['pdf', 'docx'].includes(ext)) {
        setSnackbar({
          open: true,
          message: 'Please upload only PDF or DOCX files',
          severity: 'error'
        });
        return;
      }

      setResumeFile(f);
      setFileName(f.name);
      setSnackbar({
        open: true,
        message: `File "${f.name}" dropped successfully`,
        severity: 'success'
      });
    }
  }

  // Validate inputs and send to backend
  const clearSignature = () => {
    if (signaturePadRef.current) {
      signaturePadRef.current.clear();
      setSignature('');
      setSignatureError(false);
    }
  };

  const confirmSignature = () => {
    if (signaturePadRef.current && !signaturePadRef.current.isEmpty()) {
      const dataUrl = signaturePadRef.current.getTrimmedCanvas().toDataURL('image/png');
      setSignature(dataUrl);
      setSignatureError(false);
      setSnackbar({
        open: true,
        message: 'Signature confirmed',
        severity: 'success'
      });
    } else {
      setSignatureError(true);
      setSnackbar({
        open: true,
        message: 'Please provide a signature',
        severity: 'error'
      });
    }
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSignatureError(false);

    if (!resumeFile) {
      setError('Please attach a resume (PDF or DOCX).');
      return;
    }
    if (!jobDescription.trim()) {
      setError('Please paste or enter the job description.');
      return;
    }
    if (!signature) {
      setSignatureError(true);
      setError('Please sign the form before submitting.');
      return;
    }

    // Optionally validate MIME type
    if (acceptedTypes.length && !acceptedTypes.includes(resumeFile.type)) {
      // Some browsers may not provide proper MIME for DOCX; you can also validate by extension
      const ext = resumeFile.name.split('.').pop().toLowerCase();
      if (!['pdf', 'docx'].includes(ext)) {
        setError('Only PDF or DOCX files are supported.');
        return;
      }
    }

    // Prepare FormData and send with Axios
    const fd = new FormData();
    fd.append('resume', resumeFile);
    fd.append('job_description', jobDescription);
    fd.append('signature', signature);

    try {
      setLoading(true);
      setMatchPercentage(null);
      setCommonKeywords([]);
      setMissingKeywords([]);
      setSummary('');

      // POST to Flask endpoint /match
      // Make sure your Flask backend is running and allows CORS or the React app proxies requests
      const resp = await axios.post('/match', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        // timeout: 60000, // optional
      });

      // Expected JSON format (example):
      // { match_percentage: 78.53, common_keywords: [...], missing_keywords: [...], summary: '...', report_id: '...' }
      const data = resp.data;
      
      // Store the report ID in a global variable
      window.lastReportId = data.report_id;

      // show success snackbar
      setSnackbar({ open: true, message: 'Analysis complete', severity: 'success' });

      if (data.error) {
        setError(data.error || 'Server returned an error.');
        setSnackbar({ open: true, message: data.error || 'Server error', severity: 'error' });
      } else {
        setMatchPercentage(Number(data.match_percentage || 0));
        setCommonKeywords(Array.isArray(data.common_keywords) ? data.common_keywords : []);
        setMissingKeywords(Array.isArray(data.missing_keywords) ? data.missing_keywords : []);
        setSummary(data.summary || '');
      }
    } catch (err) {
      // Network or server error
      console.error(err);
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error);
        setSnackbar({ open: true, message: err.response.data.error, severity: 'error' });
      } else {
        setError('Network or server error. Make sure backend is reachable and CORS is enabled.');
        setSnackbar({ open: true, message: 'Network or server error', severity: 'error' });
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar position="static" color="primary" elevation={1}>
        <Toolbar>
          <CloudUploadIcon sx={{ mr: 1 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            AI Resume Matcher
          </Typography>
          <Button color="inherit" href="#" onClick={(e) => e.preventDefault()}>
            Help
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ py: 4 }}>
        {/* Backdrop spinner while uploading / processing */}
        <Backdrop open={loading} sx={{ zIndex: (theme) => theme.zIndex.drawer + 2, color: '#fff' }}>
          <CircularProgress color="inherit" />
        </Backdrop>
        <Card variant="outlined" sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h5" gutterBottom>
              Upload Resume
            </Typography>
            <form onSubmit={handleSubmit}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12}>
                  {/* Drop area */}
                  <Paper
                    variant="outlined"
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={onChooseFileClick}
                    sx={{
                      border: 2,
                      borderColor: dragOver ? 'primary.main' : 'divider',
                      borderStyle: 'dashed',
                      borderRadius: 2,
                      p: 3,
                      textAlign: 'center',
                      backgroundColor: dragOver ? 'action.hover' : 'background.paper',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        backgroundColor: 'action.hover',
                        borderColor: 'primary.main',
                      },
                    }}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.docx"
                      style={{ display: 'none' }}
                      onChange={handleFileSelected}
                    />
                    <BackupIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                    <Typography variant="h6" gutterBottom>
                      Drag & Drop Resume
                    </Typography>
                    <Typography variant="body1" color="textSecondary" gutterBottom>
                      or
                    </Typography>
                    <Button
                      variant="outlined"
                      startIcon={<UploadFileIcon />}
                      onClick={(e) => {
                        e.stopPropagation();
                        onChooseFileClick();
                      }}
                      sx={{ mt: 1, transition: 'transform 0.12s ease', '&:hover': { transform: 'translateY(-2px)' } }}
                    >
                      Browse Files
                    </Button>
                    <Typography variant="caption" display="block" sx={{ mt: 2 }}>
                      Supported formats: PDF, DOCX
                    </Typography>
                    {resumeFile && (
                      <Box sx={{ mt: 2, p: 1, bgcolor: 'background.default', borderRadius: 1 }}>
                        <Typography variant="body2" color="primary">
                          Selected: {fileName}
                        </Typography>
                      </Box>
                    )}
                  </Paper>
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    label="Job description"
                    placeholder="Paste the job description here..."
                    multiline
                    minRows={6}
                    fullWidth
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    variant="outlined"
                  />
                </Grid>

                <Grid item xs={12}>
                  <Card variant="outlined" sx={{ mt: 2 }}>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Sign before submit
                      </Typography>
                      <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                        Please sign below to confirm the submission
                      </Typography>
                      
                      <Box
                        sx={{
                          border: 1,
                          borderColor: signatureError ? 'error.main' : 'divider',
                          borderRadius: 1,
                          bgcolor: 'background.paper',
                          height: '200px',
                          mb: 2
                        }}
                      >
                        <SignaturePad
                          ref={signaturePadRef}
                          canvasProps={{
                            style: {
                              width: '100%',
                              height: '100%',
                            }
                          }}
                          backgroundColor="rgba(255, 255, 255, 0)"
                        />
                      </Box>

                      {signatureError && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                          Please provide your signature before submitting
                        </Alert>
                      )}

                      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                        <Button
                          variant="outlined"
                          startIcon={<DeleteIcon />}
                          onClick={clearSignature}
                        >
                          Clear
                        </Button>
                        <Button
                          variant="contained"
                          color="primary"
                          startIcon={<CheckCircleIcon />}
                          onClick={confirmSignature}
                        >
                          Confirm Signature
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>

                {error && (
                  <Grid item xs={12}>
                    <Typography color="error">{error}</Typography>
                  </Grid>
                )}

                <Grid item xs={12} display="flex" justifyContent="flex-end">
                  <Button 
                    type="submit" 
                    variant="contained" 
                    color="primary" 
                    disabled={loading} 
                    startIcon={<CloudUploadIcon />}
                    sx={{ mt: 2 }}
                  >
                    {loading ? 'Matching...' : 'Match Resume'}
                  </Button>
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </Card>

        {/* Results Dashboard */}
        {(loading || matchPercentage !== null) && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <Box sx={{ mt: 4, mb: 3 }}>
              <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                Analysis Results
              </Typography>

              <Grid container spacing={3}>
                {/* Match Score Card */}
                <Grid item xs={12} md={4}>
                  <Card
                    variant="outlined"
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      p: 3,
                      transition: 'transform 0.18s ease, box-shadow 0.18s ease',
                      '&:hover': { transform: 'translateY(-6px)', boxShadow: 6 },
                    }}
                  >
                    {loading ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', flexDirection: 'column', gap: 2 }}>
                        <Skeleton variant="circular" width={96} height={96} />
                        <Skeleton width={120} />
                      </Box>
                    ) : (
                      <>
                        <Typography variant="h6" gutterBottom color="primary">
                          Match Score
                        </Typography>
                        <Box sx={{ position: 'relative', display: 'inline-flex', my: 2 }}>
                          <CircularProgress
                            variant="determinate"
                            value={matchPercentage}
                            size={120}
                            thickness={4}
                            sx={{
                              color: matchPercentage >= 70 ? 'success.main' : matchPercentage >= 40 ? 'warning.main' : 'error.main',
                            }}
                          />
                          <Box sx={{ top: 0, left: 0, bottom: 0, right: 0, position: 'absolute', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Typography variant="h4" component="div">
                              {Math.round(matchPercentage)}%
                            </Typography>
                          </Box>
                        </Box>
                      </>
                    )}
                  </Card>
                </Grid>

                {/* Common Keywords Card */}
                <Grid item xs={12} md={4}>
                  <Card variant="outlined" sx={{ height: '100%', p: 3, transition: 'transform 0.18s ease', '&:hover': { transform: 'translateY(-4px)' } }}>
                    <Typography variant="h6" gutterBottom color="primary">
                      Common Keywords
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {loading ? (
                        <>
                          <Skeleton variant="rectangular" width={80} height={28} />
                          <Skeleton variant="rectangular" width={100} height={28} />
                          <Skeleton variant="rectangular" width={60} height={28} />
                        </>
                      ) : commonKeywords.length > 0 ? (
                        commonKeywords.map((keyword) => (
                          <Chip key={keyword} label={keyword} color="primary" size="small" sx={{ borderRadius: 1 }} />
                        ))
                      ) : (
                        <Typography variant="body2" color="text.secondary">No common keywords found</Typography>
                      )}
                    </Box>
                  </Card>
                </Grid>

                {/* Missing Keywords Card */}
                <Grid item xs={12} md={4}>
                  <Card variant="outlined" sx={{ height: '100%', p: 3, transition: 'transform 0.18s ease', '&:hover': { transform: 'translateY(-4px)' } }}>
                    <Typography variant="h6" gutterBottom color="error">
                      Missing Keywords
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {loading ? (
                        <>
                          <Skeleton variant="rectangular" width={100} height={28} />
                          <Skeleton variant="rectangular" width={80} height={28} />
                          <Skeleton variant="rectangular" width={120} height={28} />
                        </>
                      ) : missingKeywords.length > 0 ? (
                        missingKeywords.map((keyword) => (
                          <Chip key={keyword} label={keyword} color="error" size="small" sx={{ borderRadius: 1 }} />
                        ))
                      ) : (
                        <Typography variant="body2" color="text.secondary">No missing keywords detected</Typography>
                      )}
                    </Box>
                  </Card>
                </Grid>

                {/* Summary Card */}
                <Grid item xs={12}>
                  <Card variant="outlined" sx={{ p: 3, transition: 'transform 0.16s ease', '&:hover': { transform: 'translateY(-3px)' } }}>
                    <Typography variant="h6" gutterBottom color="primary">Summary</Typography>
                    {loading ? (
                      <>
                        <Skeleton width="100%" height={20} />
                        <Skeleton width="100%" height={20} />
                        <Skeleton width="60%" height={20} />
                      </>
                    ) : (
                      <>
                        <Typography variant="body1" paragraph>{summary}</Typography>
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                          <Button
                            variant="outlined"
                            color="primary"
                            startIcon={<DownloadIcon />}
                            onClick={() => {
                              if (matchPercentage === null) {
                                setSnackbar({ open: true, message: 'Please analyze a resume first', severity: 'warning' });
                                return;
                              }
                              const reportId = window.lastReportId || null;
                              if (!reportId) {
                                setSnackbar({ open: true, message: 'Report not available. Try again.', severity: 'error' });
                                return;
                              }
                              window.open(`/download-report/${reportId}`, '_blank');
                            }}
                            sx={{ '&:hover': { transform: 'scale(1.02)' }, transition: 'transform 0.12s ease' }}
                          >
                            Download Report
                          </Button>
                        </Box>
                      </>
                    )}
                  </Card>
                </Grid>
              </Grid>
            </Box>
          </motion.div>
        )}
      </Container>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={() => setSnackbar({ ...snackbar, open: false })} 
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
}