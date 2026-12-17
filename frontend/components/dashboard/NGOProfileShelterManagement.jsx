import React, { useState } from 'react';
import { Box, Typography, TextField, Button, Paper, Grid } from '@mui/material';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import HomeWorkIcon from '@mui/icons-material/HomeWork';

const NGOProfileShelterManagement = () => {
  const [ngoDetails, setNgoDetails] = useState({
    organizationName: 'Paws & Claws Animal Rescue',
    contactPerson: 'Dr. Emily White',
    email: 'contact@pawsandclaws.org',
    phone: '+1-555-123-4567',
    address: '123 Animal Haven, Cityland, 54321',
    shelterCapacity: 150,
    animalsInShelter: 120,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNgoDetails({ ...ngoDetails, [name]: value });
  };

  const handleSave = () => {
    console.log('Saving NGO details:', ngoDetails);
    // Logic to save updated NGO details to backend
    alert('NGO Profile Updated!');
  };

  return (
    <Box>
      <Typography variant="h5" component="h2" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
        8ï¸âƒ£ NGO Profile & Shelter Management
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
        From this section, NGOs can:
      </Typography>
      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
          <AccountCircleIcon sx={{ mr: 1 }} /> Organization Details
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Organization Name"
              name="organizationName"
              value={ngoDetails.organizationName}
              onChange={handleChange}
              margin="normal"
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Contact Person"
              name="contactPerson"
              value={ngoDetails.contactPerson}
              onChange={handleChange}
              margin="normal"
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Email"
              name="email"
              value={ngoDetails.email}
              onChange={handleChange}
              margin="normal"
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Phone"
              name="phone"
              value={ngoDetails.phone}
              onChange={handleChange}
              margin="normal"
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Address"
              name="address"
              value={ngoDetails.address}
              onChange={handleChange}
              margin="normal"
              variant="outlined"
            />
          </Grid>
        </Grid>
      </Paper>

      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
          <HomeWorkIcon sx={{ mr: 1 }} /> Shelter Management
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Shelter Capacity"
              name="shelterCapacity"
              type="number"
              value={ngoDetails.shelterCapacity}
              onChange={handleChange}
              margin="normal"
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Animals Currently In Shelter"
              name="animalsInShelter"
              type="number"
              value={ngoDetails.animalsInShelter}
              onChange={handleChange}
              margin="normal"
              variant="outlined"
              InputProps={{
                readOnly: true, // This would typically be updated via other actions, not directly editable
              }}
            />
          </Grid>
        </Grid>
      </Paper>

      <Button variant="contained" color="primary" onClick={handleSave} sx={{ mt: 2 }}>
        Save Profile Updates
      </Button>

      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        This keeps the system accurate and reliable.
      </Typography>
    </Box>
  );
};

export default NGOProfileShelterManagement;