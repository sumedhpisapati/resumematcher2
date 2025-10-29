import React, { useRef } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  Container,
  Paper,
  Box,
  Grid,
  Typography,
  Divider,
  Chip,
  Button,
  Avatar,
  CircularProgress,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';

const theme = createTheme({
  palette: {
    primary: { main: '#1976d2' },
    secondary: { main: '#ff9800' },
    background: { default: '#f5f7fb' },
  },
});

// Example (dummy) data
const example = {
  id: 'RPT-20251028-001',
  candidate: {
    name: 'Jane Doe',
    email: 'jane.doe@example.com',
    phone: '+1 (555) 123-4567',
    resumeFile: 'Jane_Doe_Resume.pdf',
  },
  job: {
    title: 'Senior ML Engineer',
    company: 'Acme AI',
  },
  matchScore: 78.4,
  matchedSkills: ['Python', 'scikit-learn', 'NLP', 'TensorFlow', 'SQL'],
  missingSkills: ['AWS', 'Docker', 'Kubernetes', 'Spark'],
  recommendations: [
    'Highlight cloud (AWS) experience and containerization skills.',
    'Add a short project summary for the most relevant ML projects.',
    'Quantify results (e.g., model improved accuracy by X%).',
  ],
  generatedOn: new Date().toLocaleString(),
};

export default function ReportView({ data = example }) {
  const reportRef = useRef(null);
  const handleDownload = async () => {
    if (!reportRef.current) return;

    // Render the report node to canvas at higher scale for quality
    const canvas = await html2canvas(reportRef.current, { scale: 2, useCORS: true });

    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();

    // Calculate page-height in pixels for the rendered canvas
    // We map canvas.width -> pdfWidth, so pageHeightPx = canvas.width * (pdfHeight / pdfWidth)
    const pageHeightPx = Math.floor((canvas.width * pdfHeight) / pdfWidth);

    let remainingHeight = canvas.height;
    let offsetY = 0;
    let pageCount = 0;

    // While there's still content to print, slice the canvas into page-sized chunks
    while (remainingHeight > 0) {
      pageCount += 1;

      // Create a temporary canvas to hold one page slice
      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = canvas.width;
      // height of this slice in pixels
      const sliceHeight = remainingHeight > pageHeightPx ? pageHeightPx : remainingHeight;
      pageCanvas.height = sliceHeight;

      const pageCtx = pageCanvas.getContext('2d');
      // Draw the slice from the main canvas into the page canvas
      pageCtx.fillStyle = '#ffffff';
      pageCtx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
      pageCtx.drawImage(canvas, 0, offsetY, canvas.width, sliceHeight, 0, 0, canvas.width, sliceHeight);

      const pageDataUrl = pageCanvas.toDataURL('image/png');

      // Convert slice height in px to pdf height in mm
      const imgHeightMm = (sliceHeight * pdfWidth) / canvas.width;

      if (pageCount > 1) pdf.addPage();
      pdf.addImage(pageDataUrl, 'PNG', 0, 0, pdfWidth, imgHeightMm);

      // Advance
      remainingHeight -= sliceHeight;
      offsetY += sliceHeight;
    }

    pdf.save(`resume_report_${data.id || 'report'}.pdf`);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <Container maxWidth="md" sx={{ py: 4 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Typography variant="h5" component="h1">
            Resume Match Report
          </Typography>

          <Button variant="contained" startIcon={<DownloadIcon />} color="primary" onClick={handleDownload}>
            Download PDF
          </Button>
        </Box>

        <Paper elevation={2} ref={reportRef} sx={{ p: 3, bgcolor: 'background.paper' }}>
          {/* Header */}
          <Box display="flex" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
            <Box display="flex" alignItems="center">
              <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>RM</Avatar>
              <Box>
                <Typography variant="h6">AI Resume Matcher</Typography>
                <Typography variant="body2" color="text.secondary">Professional candidate analysis</Typography>
              </Box>
            </Box>

            <Box textAlign="right">
              <Typography variant="subtitle2">Report ID: {data.id}</Typography>
              <Typography variant="caption" color="text.secondary">Generated: {data.generatedOn}</Typography>
            </Box>
          </Box>

          <Divider sx={{ my: 2 }} />

          {/* Resume Info */}
          <Typography variant="subtitle1" gutterBottom>Resume Info</Typography>
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2"><strong>Candidate:</strong> {data.candidate.name}</Typography>
              <Typography variant="body2"><strong>Email:</strong> {data.candidate.email}</Typography>
              <Typography variant="body2"><strong>Phone:</strong> {data.candidate.phone}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2"><strong>Applied Role:</strong> {data.job.title}</Typography>
              <Typography variant="body2"><strong>Company:</strong> {data.job.company}</Typography>
              <Typography variant="body2"><strong>Resume File:</strong> {data.candidate.resumeFile}</Typography>
            </Grid>
          </Grid>

          <Divider sx={{ my: 2 }} />

          {/* Match Score */}
          <Typography variant="subtitle1" gutterBottom>Match Score</Typography>
          <Box display="flex" alignItems="center" sx={{ mb: 2 }}>
            <Box sx={{ mr: 3, textAlign: 'center' }}>
              <CircularProgress
                variant="determinate"
                value={Math.round(data.matchScore)}
                size={96}
                thickness={6}
                sx={{
                  color: data.matchScore >= 75 ? 'success.main' : data.matchScore >= 50 ? 'warning.main' : 'error.main',
                }}
              />
            </Box>
            <Box>
              <Typography variant="h4" component="div">{Math.round(data.matchScore)}%</Typography>
              <Typography variant="body2" color="text.secondary">Overall match between resume and job description</Typography>
            </Box>
          </Box>

          <Divider sx={{ my: 2 }} />

          {/* Skills Comparison */}
          <Typography variant="subtitle1" gutterBottom>Skills Comparison</Typography>
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" sx={{ mb: 1 }}><strong>Matched Skills</strong></Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {data.matchedSkills.map((s) => (
                  <Chip key={s} label={s} color="primary" />
                ))}
              </Box>
            </Grid>

            <Grid item xs={12} md={6}>
              <Typography variant="body2" sx={{ mb: 1 }}><strong>Missing / Weak Skills</strong></Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {data.missingSkills.map((s) => (
                  <Chip key={s} label={s} color="error" variant="outlined" />
                ))}
              </Box>
            </Grid>
          </Grid>

          <Divider sx={{ my: 2 }} />

          {/* Recommendations */}
          <Typography variant="subtitle1" gutterBottom>Recommendations</Typography>
          <Box component="ul" sx={{ pl: 3, mb: 0 }}>
            {data.recommendations.map((r, idx) => (
              <li key={idx}>
                <Typography variant="body2">{r}</Typography>
              </li>
            ))}
          </Box>

          <Divider sx={{ my: 2 }} />

          <Typography variant="caption" color="text.secondary">This report was generated by the AI Resume Matcher. Use this report to improve candidate fit and guide interview questions.</Typography>
        </Paper>
      </Container>
    </ThemeProvider>
  );
}
