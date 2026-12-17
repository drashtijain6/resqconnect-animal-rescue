import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { getAuthToken } from '@/utils/auth';
import { Box, Typography, Card, CardContent, Grid, Button, Avatar, Chip, Dialog, DialogTitle, DialogContent, DialogActions, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import PetsIcon from '@mui/icons-material/Pets';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';

const RescueTeamAssignment = () => {
  const [volunteers, setVolunteers] = useState([]);
  const [recentRescues, setRecentRescues] = useState([]);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedVolunteer, setSelectedVolunteer] = useState(null);
  const [selectedRescue, setSelectedRescue] = useState('');
  const pollingRef = useRef(null);

  const fetchVolunteers = async () => {
    try {
      const token = getAuthToken();
      if (!token) {
        console.debug('No auth token present; cannot fetch volunteers');
        setVolunteers([]);
        return;
      }

      // ensure axios has authorization header
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      const resp = await axios.get('http://localhost:5000/api/v1/volunteer/list');

      const body = resp?.data;
      let list = [];
      if (!body) list = [];
      else if (Array.isArray(body)) list = body;
      else if (body.volunteers) list = body.volunteers;
      else if (body.data && Array.isArray(body.data.volunteers)) list = body.data.volunteers;
      else if (body.data && Array.isArray(body.data)) list = body.data;

      setVolunteers(list || []);
    } catch (err) {
      console.debug('Failed to fetch volunteers:', err?.response?.data || err.message);
      if (err.response && err.response.status === 401) {
        // token invalid or expired
        console.debug('Volunteer list request unauthorized (401). Clearing token.');
        localStorage.removeItem('token');
      }
    }
  };

  const fetchRecentRescues = async () => {
    try {
      const token = getAuthToken();
      if (!token) return;
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      const resp = await axios.get('http://localhost:5000/api/v1/ngo/dashboard');
      const body = resp?.data;
      let rescues = [];
      if (body) {
        if (body.data && Array.isArray(body.data.recentRescues)) rescues = body.data.recentRescues;
        else if (Array.isArray(body.recentRescues)) rescues = body.recentRescues;
      }
      setRecentRescues(rescues || []);
    } catch (err) {
      console.debug('Failed to fetch recent rescues:', err?.response?.data || err.message);
    }
  };

  useEffect(() => {
    fetchVolunteers();

    fetchRecentRescues();

    // Poll every 10 seconds to pick up new volunteers
    pollingRef.current = setInterval(fetchVolunteers, 10000);
    return () => clearInterval(pollingRef.current);
  }, []);

  const handleAssign = (rescuerId) => {
    setSelectedVolunteer(rescuerId);
    setAssignDialogOpen(true);
  };

  const confirmAssign = async () => {
    if (!selectedVolunteer || !selectedRescue) return;
    try {
      await axios.post(`http://localhost:5000/api/v1/rescues/${selectedRescue}/assign`, { volunteerId: selectedVolunteer });
      // update recentRescues locally
      setRecentRescues(prev => prev.map(r => r.id === selectedRescue ? { ...r, status: 'assigned', assignedVolunteerId: selectedVolunteer } : r));
      // mark volunteer as assigned locally
      setVolunteers(prev => prev.map(v => v.id === selectedVolunteer ? { ...v, assignedRescueId: selectedRescue } : v));
      setAssignDialogOpen(false);
      setSelectedRescue('');
      setSelectedVolunteer(null);
    } catch (err) {
      console.error('Assign API error', err?.response?.data || err.message);
    }
  };

  return (
    <Box>
      <Typography variant="h5" component="h2" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
        3. Rescue Team & Volunteer Assignment
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
        This section allows the NGO to manage its animal rescue team.
      </Typography>
      <Box sx={{ mb: 2 }}>
        <Button variant="outlined" size="small" onClick={fetchVolunteers}>Refresh Volunteers</Button>
      </Box>

      <Grid container spacing={3}>
        {volunteers.map((v) => (
          <Grid item xs={12} md={6} lg={4} key={v.id}>
            <Card variant="outlined">
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'secondary.main', mr: 2 }}>{(v.full_name || 'V')[0]}</Avatar>
                  <Box>
                    <Typography variant="h6" component="div">{v.full_name}</Typography>
                    <Typography variant="body2" color="text.secondary">{v.email}</Typography>
                  </Box>
                </Box>
                <Box sx={{ mb: 1 }}>
                  <Typography variant="subtitle2">Phone:</Typography>
                  <Typography variant="body2">{v.phone || '—'}</Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                  <Chip label={`ID: ${v.id}`} size="small" />
                  <Chip label={`Joined: ${new Date(v.created_at).toLocaleDateString()}`} size="small" />
                </Box>
                {v.assignedRescueId ? (
                  <Button variant="contained" color="inherit" disabled fullWidth sx={{ mt: 2, bgcolor: '#e0e0e0', color: '#666' }}>
                    Assigned
                  </Button>
                ) : (
                  <Button 
                    variant="contained" 
                    color="primary"
                    onClick={() => handleAssign(v.id)}
                    fullWidth
                    sx={{ mt: 2 }}
                  >
                    Assign to Case
                  </Button>
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      
      <Dialog open={assignDialogOpen} onClose={() => setAssignDialogOpen(false)}>
        <DialogTitle>Assign Rescue to Volunteer</DialogTitle>
        <DialogContent>
          <FormControl fullWidth margin="normal">
            <InputLabel>Select Rescue</InputLabel>
            <Select value={selectedRescue} onChange={(e) => setSelectedRescue(e.target.value)}>
              <MenuItem value="">Select...</MenuItem>
              {recentRescues.map(r => (
                <MenuItem key={r.id} value={r.id}>{`#${r.id} — ${r.category || r.species || 'Rescue'} — ${r.status}`}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignDialogOpen(false)}>Cancel</Button>
          <Button onClick={confirmAssign} variant="contained">Confirm</Button>
        </DialogActions>
      </Dialog>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        This ensures animals are rescued humanely and safely.
      </Typography>
    </Box>
  );
};

export default RescueTeamAssignment;