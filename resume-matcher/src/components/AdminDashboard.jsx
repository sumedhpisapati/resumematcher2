import React from 'react';
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  AppBar,
  Toolbar,
  Typography,
  Container,
  Grid,
  Card,
  CardContent,
  Box,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
} from '@mui/material';
import {
  Assessment as AssessmentIcon,
  Description as DescriptionIcon,
  TrendingUp as TrendingUpIcon,
  Code as CodeIcon,
  SupervisorAccount as AdminIcon,
} from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Sample data - replace with actual data from your backend
const sampleData = {
  totalResumes: 256,
  averageScore: 72.5,
  topMissingSkills: [
    { skill: 'Python', count: 45 },
    { skill: 'React.js', count: 38 },
    { skill: 'AWS', count: 32 },
    { skill: 'Docker', count: 28 },
    { skill: 'Machine Learning', count: 25 },
  ],
  monthlyStats: [
    { month: 'May', resumes: 42, avgScore: 70 },
    { month: 'Jun', resumes: 48, avgScore: 73 },
    { month: 'Jul', resumes: 56, avgScore: 71 },
    { month: 'Aug', resumes: 62, avgScore: 74 },
    { month: 'Sep', resumes: 58, avgScore: 72 },
    { month: 'Oct', resumes: 64, avgScore: 75 },
  ],
};

// Create a custom theme
const theme = createTheme({
  palette: {
    primary: { main: '#1976d2' },
    secondary: { main: '#ff9800' },
    background: { default: '#f5f7fb' },
  },
});

export default function AdminDashboard() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ flexGrow: 1 }}>
        {/* App Bar */}
        <AppBar position="static" elevation={1}>
          <Toolbar>
            <AdminIcon sx={{ mr: 2 }} />
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              Admin Dashboard
            </Typography>
          </Toolbar>
        </AppBar>

        {/* Main Content */}
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
          {/* Summary Cards */}
          <Grid container spacing={3}>
            {/* Total Resumes Card */}
            <Grid item xs={12} md={4}>
              <Card elevation={2}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <DescriptionIcon color="primary" sx={{ mr: 1 }} />
                    <Typography variant="h6" component="div">
                      Total Resumes
                    </Typography>
                  </Box>
                  <Typography variant="h3" component="div" color="primary">
                    {sampleData.totalResumes}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Processed in total
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Average Score Card */}
            <Grid item xs={12} md={4}>
              <Card elevation={2}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <AssessmentIcon color="primary" sx={{ mr: 1 }} />
                    <Typography variant="h6" component="div">
                      Average Match Score
                    </Typography>
                  </Box>
                  <Typography variant="h3" component="div" color="primary">
                    {sampleData.averageScore}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Across all resumes
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Top Missing Skills Card */}
            <Grid item xs={12} md={4}>
              <Card elevation={2}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <CodeIcon color="primary" sx={{ mr: 1 }} />
                    <Typography variant="h6" component="div">
                      Top Missing Skills
                    </Typography>
                  </Box>
                  <List dense>
                    {sampleData.topMissingSkills.map((skill, index) => (
                      <React.Fragment key={skill.skill}>
                        {index > 0 && <Divider />}
                        <ListItem>
                          <ListItemIcon>
                            <TrendingUpIcon color={index < 3 ? "error" : "action"} />
                          </ListItemIcon>
                          <ListItemText 
                            primary={skill.skill}
                            secondary={`${skill.count} resumes`}
                          />
                        </ListItem>
                      </React.Fragment>
                    ))}
                  </List>
                </CardContent>
              </Card>
            </Grid>

            {/* Chart Card */}
            <Grid item xs={12}>
              <Card elevation={2}>
                <CardContent>
                  <Typography variant="h6" gutterBottom component="div">
                    Monthly Performance
                  </Typography>
                  <Box sx={{ width: '100%', height: 400 }}>
                    <ResponsiveContainer>
                      <LineChart
                        data={sampleData.monthlyStats}
                        margin={{
                          top: 20,
                          right: 30,
                          left: 20,
                          bottom: 20,
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis yAxisId="left" />
                        <YAxis yAxisId="right" orientation="right" />
                        <Tooltip />
                        <Line
                          yAxisId="left"
                          type="monotone"
                          dataKey="resumes"
                          stroke="#1976d2"
                          name="Resumes"
                          strokeWidth={2}
                        />
                        <Line
                          yAxisId="right"
                          type="monotone"
                          dataKey="avgScore"
                          stroke="#ff9800"
                          name="Avg Score"
                          strokeWidth={2}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </ThemeProvider>
  );
}