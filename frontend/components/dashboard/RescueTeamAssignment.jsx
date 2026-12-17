import React from 'react';
import { Box, Typography, Card, CardContent, Grid, Button, Avatar, Chip } from '@mui/material';
import PetsIcon from '@mui/icons-material/Pets';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';

const RescueTeamAssignment = () => {
  // Mock data for rescuers and volunteers
  const rescuers = [
    {
      id: 1,
      name: 'Alice Smith',
      experience: 'High (5+ years)',
      animalExpertise: ['Dogs', 'Cats'],
      transport: true,
      medicalSupport: true,
      status: 'Available',
    },
    {
      id: 2,
      name: 'Bob Johnson',
      experience: 'Medium (2-4 years)',
      animalExpertise: ['Birds', 'Reptiles'],
      transport: false,
      medicalSupport: false,
      status: 'On Rescue',
    },
    {
      id: 3,
      name: 'Charlie Brown',
      experience: 'Low (0-1 year)',
      animalExpertise: ['Cows', 'Farm Animals'],
      transport: true,
      medicalSupport: false,
      status: 'Available',
    },
  ];

  const handleAssign = (rescuerId) => {
    console.log('Assigned rescuer');
    // Logic to assign rescuer to a case
  };

  return (
    <Box>
      <Typography variant="h5" component="h2" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
        3ï¸âƒ£ Rescue Team & Volunteer Assignment
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
        This section allows the NGO to manage its animal rescue team.
      </Typography>
      <Grid container spacing={3}>
        {rescuers.map((rescuer) => (
          <Grid item xs={12} md={6} lg={4} key={rescuer.id}>
            <Card variant="outlined">
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'secondary.main', mr: 2 }}>{rescuer.name[0]}</Avatar>
                  <Box>
                    <Typography variant="h6" component="div">{rescuer.name}</Typography>
                    <Typography variant="body2" color="text.secondary">{rescuer.experience}</Typography>
                  </Box>
                </Box>
                <Box sx={{ mb: 1 }}>
                  <Typography variant="subtitle2">Animal Expertise:</Typography>
                  {rescuer.animalExpertise.map((animal, index) => (
                    <Chip key={index} label={animal} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                  ))}
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <DirectionsCarIcon sx={{ mr: 1, fontSize: 'small' }} />
                  <Typography variant="body2">Transport: {rescuer.transport ? 'Yes' : 'No'}</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <LocalHospitalIcon sx={{ mr: 1, fontSize: 'small' }} />
                  <Typography variant="body2">Medical Support: {rescuer.medicalSupport ? 'Yes' : 'No'}</Typography>
                </Box>
                <Button 
                  variant="contained" 
                  color={rescuer.status === 'Available' ? 'primary' : 'default'}
                  onClick={() => handleAssign(rescuer.id)}
                  disabled={rescuer.status !== 'Available'}
                  fullWidth
                >
                  {rescuer.status === 'Available' ? 'Assign to Case' : 'Unavailable'}
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        This ensures animals are rescued humanely and safely.
      </Typography>
    </Box>
  );
};

export default RescueTeamAssignment;