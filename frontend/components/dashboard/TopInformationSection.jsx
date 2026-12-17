import React from 'react';
import { Box, Typography, Card, CardContent, Grid, Chip } from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';

const TopInformationSection = () => {
  // Mock data for NGO information
  const ngoName = "Paws & Claws Animal Rescue";
  const accountStatus = "Active"; // Can be Active/Verified
  const notificationCount = 3;

  return (
    <Box>
      <Typography variant="h5" component="h2" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
        1ï¸âƒ£ Top Information Section
      </Typography>
      <Grid container spacing={2} alignItems="center">
        <Grid item xs={12} md={6}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" component="div">
                NGO Name: <span style={{ fontWeight: 'bold' }}>{ngoName}</span>
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                <Typography variant="body1" sx={{ mr: 1 }}>
                  Account Status:
                </Typography>
                <Chip 
                  icon={<CheckCircleOutlineIcon />}
                  label={accountStatus}
                  color="success"
                  size="small"
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card variant="outlined">
            <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <NotificationsActiveIcon sx={{ mr: 1, color: 'warning.main' }} />
                <Typography variant="h6" component="div">
                  Notification Alerts:
                </Typography>
              </Box>
              <Chip 
                label={`${notificationCount} new alerts`}
                color="error"
                size="medium"
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        This ensures the NGO never misses a critical animal rescue alert.
      </Typography>
    </Box>
  );
};

export default TopInformationSection;