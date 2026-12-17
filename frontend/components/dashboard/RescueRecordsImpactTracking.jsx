import React from 'react';
import { Box, Typography, Card, CardContent, Grid, List, ListItem, ListItemText, Divider } from '@mui/material';
import HistoryIcon from '@mui/icons-material/History';
import BarChartIcon from '@mui/icons-material/BarChart';

const RescueRecordsImpactTracking = () => {
  // Mock data for rescue records and impact
  const rescueHistory = [
    { id: 1, date: '2026-01-10', animal: 'Injured Dog', outcome: 'Adopted' },
    { id: 2, date: '2026-01-05', animal: 'Stray Cat', outcome: 'Rehabilitated' },
    { id: 3, date: '2025-12-28', animal: 'Abandoned Bird', outcome: 'Released' },
  ];

  const impactStats = [
    { label: 'Total Animals Saved', value: 125 },
    { label: 'Cases Handled This Month', value: 15 },
    { label: 'Successful Adoptions', value: 70 },
  ];

  return (
    <Box>
      <Typography variant="h5" component="h2" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
        7ï¸âƒ£ Rescue Records & Impact Tracking
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
        This section stores:
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <HistoryIcon sx={{ mr: 1 }} /> History of Animal Rescues
              </Typography>
              <List dense>
                {rescueHistory.map((record) => (
                  <React.Fragment key={record.id}>
                    <ListItem>
                      <ListItemText 
                        primary={`Date: ${record.date}`}
                        secondary={`Outcome: ${record.outcome}`}
                      />
                    </ListItem>
                    <Divider component="li" />
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <BarChartIcon sx={{ mr: 1 }} /> Impact Statistics
              </Typography>
              <List dense>
                {impactStats.map((stat, index) => (
                  <ListItem key={index}>
                    <ListItemText 
                      primary={stat.label}
                      secondary={<Typography component="span" variant="h5" color="primary.main" sx={{ fontWeight: 'bold' }}>{stat.value}</Typography>}
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        This helps NGOs: Show impact to donors and authorities, Improve future rescue planning.
      </Typography>
    </Box>
  );
};

export default RescueRecordsImpactTracking;