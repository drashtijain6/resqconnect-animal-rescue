import React from 'react';
import { Box, Typography, Card, CardContent, Grid, Button, Chip } from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PetsIcon from '@mui/icons-material/Pets';
import WarningIcon from '@mui/icons-material/Warning';

const IncomingAnimalRescueRequests = () => {
  // Mock data for incoming requests
  const requests = [
    {
      id: 1,
      animalType: 'Dog',
      condition: 'Injured',
      location: 'Street XYZ, Sector 14',
      urgency: 'high',
    },
    {
      id: 2,
      animalType: 'Cat',
      condition: 'Stuck in drain',
      location: 'Park Avenue, Block B',
      urgency: 'medium',
    },
    {
      id: 3,
      animalType: 'Bird',
      condition: 'Abandoned',
      location: 'City Garden Apartments',
      urgency: 'low',
    },
  ];

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'success';
      default:
        return 'info';
    }
  };

  const handleAccept = (id) => {
    console.log('Accepted request');
    // Logic to accept the request
  };

  const handleRejectForward = (id) => {
    console.log('Rejected/Forwarded request'); // Log for debugging
    // Logic to reject or forward the request
  };

  return (
    <Box>
      <Typography variant="h5" component="h2" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
        2. Incoming Animal Rescue Requests
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
        This is the most important section of the dashboard.
      </Typography>
      <Grid container spacing={3}>
        {requests.map((request) => (
          <Grid item xs={12} md={6} lg={4} key={request.id}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" component="div" sx={{ mb: 1 }}>
                  <PetsIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                  {request.animalType} - {request.condition}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <LocationOnIcon sx={{ mr: 0.5, color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    {request.location}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <WarningIcon sx={{ mr: 0.5, color: 'text.secondary' }} />
                  <Typography variant="body2" sx={{ mr: 1 }}>
                    Urgency:
                  </Typography>
                  <Chip label={request.urgency.toUpperCase()} color={getUrgencyColor(request.urgency)} size="small" />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Button 
                    variant="contained" 
                    color="success" 
                    onClick={() => handleAccept(request.id)}
                    sx={{ flexGrow: 1, mr: 1 }}
                  >
                    Accept
                  </Button>
                  <Button 
                    variant="outlined" 
                    color="error" 
                    onClick={() => handleRejectForward(request.id)}
                    sx={{ flexGrow: 1, ml: 1 }}
                  >
                    Reject / Forward
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        This helps NGOs prioritize animals that need immediate care.
      </Typography>
    </Box>
  );
};

export default IncomingAnimalRescueRequests;