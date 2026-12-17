import React, { useState } from 'react';
import { Box, Typography, Card, CardContent, Grid, Button, MenuItem, Select, FormControl, InputLabel, Chip } from '@mui/material';
import HealingIcon from '@mui/icons-material/Healing';
import HomeIcon from '@mui/icons-material/Home';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';

const AnimalCareFollowUpSection = () => {
  const [animals, setAnimals] = useState([
    { id: 1, name: 'Buddy (Dog)', status: 'Under Treatment', firstAid: true, vetVisit: true, shelterStatus: 'In Shelter' },
    { id: 2, name: 'Whiskers (Cat)', status: 'Recovered', firstAid: true, vetVisit: true, shelterStatus: 'Adopted' },
    { id: 3, name: 'Feathers (Bird)', status: 'Under Treatment', firstAid: false, vetVisit: false, shelterStatus: 'At Home Care' },
  ]);

  const handleStatusChange = (id, newStatus) => {
    setAnimals(animals.map(animal => 
      animal.id === id ? { ...animal, status: newStatus } : animal
    ));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Under Treatment': return 'warning';
      case 'Recovered': return 'success';
      case 'Adopted': return 'info';
      default: return 'default';
    }
  };

  return (
    <Box>
      <Typography variant="h5" component="h2" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
        6ï¸âƒ£ Animal Care & Follow-Up Section
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
        After rescue, the NGO can record:
      </Typography>
      <Grid container spacing={3}>
        {animals.map((animal) => (
          <Grid item xs={12} md={6} lg={4} key={animal.id}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" component="div" sx={{ mb: 1 }}>
                  {animal.name}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <HealingIcon sx={{ mr: 1, fontSize: 'small' }} />
                  <Typography variant="body2">First Aid: {animal.firstAid ? 'Yes' : 'No'}</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <LocalHospitalIcon sx={{ mr: 1, fontSize: 'small' }} />
                  <Typography variant="body2">Vet Visit: {animal.vetVisit ? 'Yes' : 'No'}</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <HomeIcon sx={{ mr: 1, fontSize: 'small' }} />
                  <Typography variant="body2">Shelter Status: {animal.shelterStatus}</Typography>
                </Box>
                
                <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                  <InputLabel id="status-label-">Recovery Status</InputLabel>
                  <Select
                    labelId="status-label-"
                    value={animal.status}
                    label="Recovery Status"
                    onChange={(e) => handleStatusChange(animal.id, e.target.value)}
                  >
                    <MenuItem value={"Under Treatment"}>Under Treatment</MenuItem>
                    <MenuItem value={"Recovered"}>Recovered</MenuItem>
                    <MenuItem value={"Adopted"}>Adopted</MenuItem>
                  </Select>
                </FormControl>
                <Chip label={animal.status} color={getStatusColor(animal.status)} sx={{ width: '100%' }} />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        This ensures animals receive continued care, not just rescue.
      </Typography>
    </Box>
  );
};

export default AnimalCareFollowUpSection;