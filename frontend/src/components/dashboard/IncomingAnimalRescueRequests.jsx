import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { getAuthToken } from '@/utils/auth';
import { Box, Typography, Card, CardContent, Grid, Button, Chip } from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PetsIcon from '@mui/icons-material/Pets';
import WarningIcon from '@mui/icons-material/Warning';

const IncomingAnimalRescueRequests = () => {
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    const loadIncoming = async () => {
      try {
        const token = getAuthToken();
        if (token) axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        const resp = await axios.get('http://localhost:5000/api/v1/ngo/dashboard');
        const body = resp?.data;
        let rescues = [];
        if (body) {
          if (body.data && Array.isArray(body.data.recentRescues)) rescues = body.data.recentRescues;
          else if (Array.isArray(body.recentRescues)) rescues = body.recentRescues;
        }
        // Only show rescues with status 'reported' (incoming)
        const incoming = rescues.filter(r => (r.status || '').toLowerCase() === 'reported');
        setRequests(incoming);
      } catch (err) {
        console.debug('Failed to load incoming rescues:', err?.response?.data || err.message);
      }
    };

    loadIncoming();
  }, []);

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
    (async () => {
      try {
        await axios.put(`http://localhost:5000/api/v1/rescues/${id}`, { status: 'accepted' });
        setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'accepted' } : r));
      } catch (err) {
        console.error('Accept error', err?.response?.data || err.message);
      }
    })();
  };

  const handleRejectForward = (id) => {
    (async () => {
      try {
        await axios.put(`http://localhost:5000/api/v1/rescues/${id}`, { status: 'rejected' });
        setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'rejected' } : r));
      } catch (err) {
        console.error('Reject error', err?.response?.data || err.message);
      }
    })();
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
                  <Chip label={(request.urgency || '').toUpperCase()} color={getUrgencyColor((request.urgency || '').toLowerCase())} size="small" />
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