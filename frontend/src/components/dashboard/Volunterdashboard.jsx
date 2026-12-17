import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { getAuthToken } from '@/utils/auth';
import { Box, Typography, Container, Grid, Paper, Alert, Chip, IconButton, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Select, MenuItem, FormControl, InputLabel, Card, CardContent, CardActions, Avatar, Badge, Divider, List, ListItem, ListItemText, ListItemIcon, Tabs, Tab, Link, Snackbar } from '@mui/material';
import { styled } from '@mui/material/styles';
import { 
  Pets, 
  LocationOn, 
  Phone, 
  Message, 
  CheckCircle, 
  RadioButtonUnchecked, 
  NavigateNext,
  Edit,
  History,
  Person,
  NotificationsActive,
  Emergency,
  MedicalServices,
  LocalShipping,
  AccessTime,
  PriorityHigh,
  Map,
  Directions,
  Update,
  Send,
  Close,
  CameraAlt,
  Notes
} from '@mui/icons-material';

const Item = styled(Paper)(({ theme }) => ({
  backgroundColor: theme.palette.mode === 'dark' ? '#1A2027' : '#fff',
  ...theme.typography.body2,
  padding: theme.spacing(3),
  color: theme.palette.text.secondary,
  marginBottom: theme.spacing(3),
  borderRadius: theme.shape.borderRadius,
  boxShadow: theme.shadows[1],
}));

const StatusChip = styled(Chip)(({ theme, status }) => ({
  fontWeight: 'bold',
  ...(status === 'high' && {
    backgroundColor: '#ff4444',
    color: 'white',
  }),
  ...(status === 'medium' && {
    backgroundColor: '#ff9800',
    color: 'white',
  }),
  ...(status === 'low' && {
    backgroundColor: '#4caf50',
    color: 'white',
  }),
}));

const VolunteerDashboard = () => {
  const [volunteerData, setVolunteerData] = useState({
    name: '',
    id: '',
    ngo: '',
    status: '',
    totalRescues: 0,
    availability: 'inactive',
    phone: ''
  });

  const [assignedRescues, setAssignedRescues] = useState([]);

  const [rescueHistory, setRescueHistory] = useState([
    {
      id: 'RES-099',
      animalType: 'Bird',
      date: '2024-01-15',
      status: 'completed',
      outcome: 'Released after treatment'
    },
    {
      id: 'RES-098',
      animalType: 'Cow',
      date: '2024-01-14',
      status: 'completed',
      outcome: 'Handed to veterinary clinic'
    }
  ]);

  const [selectedRescue, setSelectedRescue] = useState(null);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [communicationDialogOpen, setCommunicationDialogOpen] = useState(false);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [message, setMessage] = useState('');
  const [reportTab, setReportTab] = useState(0);
  const [firstAid, setFirstAid] = useState('');
  const [handedTo, setHandedTo] = useState('');
  const [observations, setObservations] = useState('');
  const [reportGenerating, setReportGenerating] = useState(false);
  const [generatedReportPath, setGeneratedReportPath] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const handleStatusUpdate = () => {
    if (selectedRescue && newStatus) {
      setAssignedRescues(prev => 
        prev.map(rescue => 
          rescue.id === selectedRescue.id 
            ? { ...rescue, status: newStatus }
            : rescue
        )
      );
      setStatusDialogOpen(false);
      setNewStatus('');
    }
  };

  const handleSendMessage = () => {
    if (message.trim()) {
      // In real app, this would send to backend
      console.log('Sending message:', message);
      setMessage('');
      setCommunicationDialogOpen(false);
    }
  };

  const generateReportForSelected = async () => {
    if (!selectedRescue) {
      setSnackbar({ open: true, message: 'Select a rescue before submitting report.', severity: 'warning' });
      return;
    }

    try {
      setReportGenerating(true);
      const token = getAuthToken();
      if (token) axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      const payload = {
        summary: observations || `Report for rescue ${selectedRescue.id}`,
        details: `FirstAid: ${firstAid}; HandedTo: ${handedTo}; Notes: ${observations}`,
        rescuedBy: volunteerData.name || ''
      };

      const resp = await axios.post(`http://localhost:5000/api/v1/rescues/${selectedRescue.id}/generate-report`, payload);
      const path = resp?.data?.data?.path;
      if (path) setGeneratedReportPath(path);

      await axios.put(`http://localhost:5000/api/v1/rescues/${selectedRescue.id}`, { status: 'completed' });
      setAssignedRescues(prev => prev.map(r => r.id === selectedRescue.id ? { ...r, status: 'completed' } : r));
      setRescueHistory(prev => [{ id: selectedRescue.id, animalType: selectedRescue.animalType, date: new Date().toISOString().split('T')[0], status: 'completed', outcome: observations || 'Rescued' }, ...prev]);
      setVolunteerData(prev => ({ ...prev, totalRescues: (prev.totalRescues || 0) + 1 }));

      setSnackbar({ open: true, message: 'Report submitted and saved.', severity: 'success' });
    } catch (err) {
      console.error('Generate report error', err?.response?.data || err.message);
      setSnackbar({ open: true, message: 'Failed to submit report.', severity: 'error' });
    } finally {
      setReportGenerating(false);
    }
  };

  const getUrgencyColor = (urgency) => {
    switch(urgency) {
      case 'high': return '#ff4444';
      case 'medium': return '#ff9800';
      case 'low': return '#4caf50';
      default: return '#666';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'completed': return <CheckCircle color="success" />;
      case 'in_progress': return <RadioButtonUnchecked color="warning" />;
      default: return <RadioButtonUnchecked color="action" />;
    }
  };

  // Load volunteer profile and assigned rescues
  useEffect(() => {
    const loadVolunteer = async () => {
      try {
        const token = getAuthToken();
        if (token) axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        const resp = await axios.get('http://localhost:5000/api/v1/volunteer/dashboard');
        const body = resp?.data;
        let volunteer = null;
        let rescues = [];
        if (body) {
          if (body.data && body.data.volunteer) volunteer = body.data.volunteer;
          else if (body.volunteer) volunteer = body.volunteer;
          if (body.data && Array.isArray(body.data.recentRescues)) rescues = body.data.recentRescues;
          else if (Array.isArray(body.recentRescues)) rescues = body.recentRescues;
        }

        if (volunteer) {
          setVolunteerData(prev => ({
            ...prev,
            name: volunteer.full_name || volunteer.name || prev.name,
            id: volunteer.id || prev.id,
            ngo: volunteer.ngo || prev.ngo,
            phone: volunteer.phone || prev.phone,
            availability: volunteer.availability || 'active'
          }));
        }

        if (rescues && rescues.length) {
          // map to expected shape
          const mapped = rescues.map(r => ({
            id: r.id,
            animalType: r.category || r.species || r.animalType || 'Animal',
            condition: r.description || r.condition || '',
            location: r.location_address || r.location || '',
            urgency: r.severity || r.urgency || 'low',
            status: r.status || 'pending',
            reportedBy: r.reported_by || r.reportedBy || '',
            reportedTime: r.created_at || r.reportedTime || '',
            instructions: r.instructions || r.description || '',
            equipment: r.equipment || [],
            contact: r.contact || ''
          }));
          setAssignedRescues(mapped);
        }
      } catch (err) {
        console.debug('Failed to load volunteer dashboard:', err?.response?.data || err.message);
      }
    };

    loadVolunteer();
  }, []);

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ fontWeight: 'bold', mb: 4 }}>
        🐾 ANIMAL RESCUE VOLUNTEER DASHBOARD
      </Typography>

      {/* 1️⃣ TOP INFORMATION SECTION */}
      <Item>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar sx={{ bgcolor: '#2196f3', width: 56, height: 56 }}>
              <Person />
            </Avatar>
            <Box>
              <Typography variant="h6" fontWeight="bold">
                {volunteerData.name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                ID: {volunteerData.id} | {volunteerData.ngo}
              </Typography>
            </Box>
          </Box>
          <Box display="flex" alignItems="center" gap={2}>
            <Badge badgeContent={assignedRescues.filter(r => r.status === 'pending').length} color="error">
              <NotificationsActive color="action" />
            </Badge>
            <Chip 
              label={volunteerData.availability === 'active' ? 'Active' : 'Inactive'} 
              color={volunteerData.availability === 'active' ? 'success' : 'default'}
              onClick={() => setProfileDialogOpen(true)}
            />
          </Box>
        </Box>
        
        {assignedRescues.some(r => r.urgency === 'high' && r.status === 'pending') && (
          <Alert severity="error" icon={<Emergency />}>
            <strong>Urgent Rescue Pending!</strong> High priority animal rescue needs immediate attention.
          </Alert>
        )}
      </Item>

      {/* 2️⃣ ASSIGNED ANIMAL RESCUE REQUESTS */}
      <Item>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mb: 3 }}>
          🚨 Assigned Animal Rescue Requests
        </Typography>
        <Grid container spacing={3}>
          {assignedRescues.map((rescue) => (
            <Grid item xs={12} md={6} key={rescue.id}>
              <Card sx={{ height: '100%', border: rescue.urgency === 'high' ? '2px solid #ff4444' : '1px solid #e0e0e0' }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Pets color="primary" />
                      <Typography variant="h6" fontWeight="bold">
                        {rescue.animalType}
                      </Typography>
                    </Box>
                    <StatusChip 
                      label={(rescue.urgency || '').toUpperCase()} 
                      status={rescue.urgency}
                      size="small"
                    />
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" mb={1}>
                    <strong>Condition:</strong> {rescue.condition}
                  </Typography>
                  
                  <Box display="flex" alignItems="center" gap={1} mb={1}>
                    <LocationOn fontSize="small" />
                    <Typography variant="body2">
                      {rescue.location}
                    </Typography>
                  </Box>
                  
                  <Box display="flex" alignItems="center" gap={1} mb={2}>
                    <AccessTime fontSize="small" />
                    <Typography variant="body2">
                      Reported: {rescue.reportedTime}
                    </Typography>
                  </Box>
                  
                  <Box display="flex" alignItems="center" gap={1} mb={2}>
                    {getStatusIcon(rescue.status)}
                    <Typography variant="body2">
                      Status: <strong>{rescue.status.replace('_', ' ').toUpperCase()}</strong>
                    </Typography>
                  </Box>
                  
                  <Divider sx={{ my: 2 }} />
                  
                  <Typography variant="body2" color="text.secondary">
                    <strong>Equipment Needed:</strong>
                  </Typography>
                  <Box display="flex" flexWrap="wrap" gap={1} mt={1}>
                    {rescue.equipment.map((item, index) => (
                      <Chip key={index} label={item} size="small" variant="outlined" />
                    ))}
                  </Box>
                </CardContent>
                
                <CardActions>
                  <Button 
                    size="small" 
                    startIcon={<Map />}
                    onClick={() => { setSelectedRescue(rescue); setViewDialogOpen(true); }}
                  >
                    View Details
                  </Button>
                  <Button 
                    size="small" 
                    startIcon={<Update />}
                    onClick={() => {
                      setSelectedRescue(rescue);
                      setStatusDialogOpen(true);
                    }}
                  >
                    Update Status
                  </Button>
                  <Button 
                    size="small" 
                    startIcon={<Directions />}
                    color="primary"
                    onClick={() => {
                      const dest = rescue.location || '';
                      if (dest) {
                        const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`;
                        window.open(url, '_blank');
                      }
                    }}
                  >
                    Navigate
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Item>

      {/* View Details / Report Dialog */}
      <Dialog open={viewDialogOpen} onClose={() => setViewDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Rescue Details - {selectedRescue?.id}</DialogTitle>
        <DialogContent>
          <Tabs value={reportTab} onChange={(e, v) => setReportTab(v)} sx={{ mb: 2 }}>
            <Tab label="Details" />
            <Tab label="Report" />
          </Tabs>

          {reportTab === 0 && (
            <Box>
              <Typography variant="subtitle1" fontWeight="bold">Condition</Typography>
              <Typography variant="body2" paragraph>{selectedRescue?.condition}</Typography>
              <Typography variant="subtitle1" fontWeight="bold">Location</Typography>
              <Typography variant="body2" paragraph>{selectedRescue?.location}</Typography>
              <Typography variant="subtitle1" fontWeight="bold">Instructions</Typography>
              <Typography variant="body2" paragraph>{selectedRescue?.instructions}</Typography>
            </Box>
          )}

          {reportTab === 1 && (
            <Box component="form">
              <FormControl fullWidth margin="normal">
                <InputLabel>First Aid Provided</InputLabel>
                <Select value={firstAid} onChange={(e) => setFirstAid(e.target.value)}>
                  <MenuItem value="">Select...</MenuItem>
                  <MenuItem value="yes">Yes</MenuItem>
                  <MenuItem value="no">No</MenuItem>
                  <MenuItem value="partial">Partial</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth margin="normal">
                <InputLabel>Animal Handed To</InputLabel>
                <Select value={handedTo} onChange={(e) => setHandedTo(e.target.value)}>
                  <MenuItem value="">Select...</MenuItem>
                  <MenuItem value="vet">Veterinary Clinic</MenuItem>
                  <MenuItem value="shelter">Animal Shelter</MenuItem>
                  <MenuItem value="owner">Original Owner</MenuItem>
                </Select>
              </FormControl>

              <TextField fullWidth multiline rows={4} label="Observations" margin="normal" value={observations} onChange={(e) => setObservations(e.target.value)} />

              {generatedReportPath ? (
                <Box mt={2}>
                  <Typography variant="body2">Report generated:</Typography>
                  <Link href={generatedReportPath} target="_blank">Open PDF</Link>
                </Box>
              ) : null}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialogOpen(false)}>Close</Button>
          {reportTab === 1 && (
            <Button variant="contained" onClick={async () => {
              if (!selectedRescue) return;
              try {
                setReportGenerating(true);
                const payload = {
                  summary: observations || `Report for rescue ${selectedRescue.id}`,
                  details: `FirstAid: ${firstAid}; HandedTo: ${handedTo}; Notes: ${observations}`,
                  rescuedBy: volunteerData.name || ''
                };
                const resp = await axios.post(`http://localhost:5000/api/v1/rescues/${selectedRescue.id}/generate-report`, payload);
                const path = resp?.data?.data?.path;
                if (path) setGeneratedReportPath(path);
                // Optionally mark rescue as completed/rescued
                await axios.put(`http://localhost:5000/api/v1/rescues/${selectedRescue.id}`, { status: 'completed' });
                setAssignedRescues(prev => prev.map(r => r.id === selectedRescue.id ? { ...r, status: 'completed' } : r));
                setRescueHistory(prev => [{ id: selectedRescue.id, animalType: selectedRescue.animalType, date: new Date().toISOString().split('T')[0], status: 'completed', outcome: observations || 'Rescued' }, ...prev]);
                setVolunteerData(prev => ({ ...prev, totalRescues: (prev.totalRescues || 0) + 1 }));
              } catch (err) {
                console.error('Generate report error', err?.response?.data || err.message);
              } finally {
                setReportGenerating(false);
              }
            }}>Generate Report</Button>
          )}
        </DialogActions>
      </Dialog>

      {/* 3️⃣ RESCUE TASK DETAILS (shown when rescue is selected) */}
      {selectedRescue && (
        <Item>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mb: 3 }}>
            📋 Rescue Task Details - {selectedRescue.id}
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" fontWeight="bold" mb={2}>
                Handling Instructions
              </Typography>
              <Typography variant="body2" paragraph>
                {selectedRescue.instructions}
              </Typography>
              
              <Typography variant="subtitle1" fontWeight="bold" mb={2}>
                Required Equipment
              </Typography>
              <List dense>
                {selectedRescue.equipment.map((item, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      <MedicalServices />
                    </ListItemIcon>
                    <ListItemText primary={item} />
                  </ListItem>
                ))}
              </List>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" fontWeight="bold" mb={2}>
                Contact Information
              </Typography>
              <Box display="flex" alignItems="center" gap={1} mb={2}>
                <Person fontSize="small" />
                <Typography variant="body2">
                  Reported by: {selectedRescue.reportedBy}
                </Typography>
              </Box>
              <Box display="flex" alignItems="center" gap={1} mb={2}>
                <Phone fontSize="small" />
                <Typography variant="body2">
                  Contact: {selectedRescue.contact}
                </Typography>
              </Box>
              
              <Button 
                variant="outlined" 
                startIcon={<Message />}
                onClick={() => setCommunicationDialogOpen(true)}
                fullWidth
              >
                Contact Reporter
              </Button>
            </Grid>
          </Grid>
        </Item>
      )}

      {/* 4️⃣ & 5️⃣ removed: Live Location and Communication Panel -- replaced by backend-driven data */}

      {/* 6️⃣ RESCUE COMPLETION & CARE UPDATE */}
      <Item>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mb: 3 }}>
          ✅ Rescue Completion & Care Update
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth margin="normal">
              <InputLabel>First Aid Provided</InputLabel>
              <Select defaultValue="">
                <MenuItem value="">Select...</MenuItem>
                <MenuItem value="yes">Yes</MenuItem>
                <MenuItem value="no">No</MenuItem>
                <MenuItem value="partial">Partial</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth margin="normal">
              <InputLabel>Animal Handed To</InputLabel>
              <Select defaultValue="">
                <MenuItem value="">Select...</MenuItem>
                <MenuItem value="vet">Veterinary Clinic</MenuItem>
                <MenuItem value="shelter">Animal Shelter</MenuItem>
                <MenuItem value="owner">Original Owner</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Additional Observations"
              multiline
              rows={3}
              margin="normal"
            />
          </Grid>
          <Grid item xs={12}>
            <Button variant="contained" startIcon={<CheckCircle />} fullWidth onClick={generateReportForSelected} disabled={reportGenerating}>
              {reportGenerating ? 'Submitting...' : 'Submit Rescue Report'}
            </Button>
          </Grid>
        </Grid>
      </Item>

      {/* 7️⃣ RESCUE HISTORY & CONTRIBUTION TRACKING */}
      <Item>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mb: 3 }}>
          📊 Rescue History & Contribution
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Box textAlign="center" p={2} sx={{ backgroundColor: '#f5f5f5', borderRadius: 2 }}>
              <Typography variant="h4" color="primary" fontWeight="bold">
                {Math.max(volunteerData.totalRescues || 0, rescueHistory.filter(r => r.status === 'completed').length)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Rescues
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box textAlign="center" p={2} sx={{ backgroundColor: '#f5f5f5', borderRadius: 2 }}>
              <Typography variant="h4" color="success.main" fontWeight="bold">
                {rescueHistory.filter(r => r.status === 'completed').length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Successful Rescues
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box textAlign="center" p={2} sx={{ backgroundColor: '#f5f5f5', borderRadius: 2 }}>
              <Typography variant="h4" color="warning.main" fontWeight="bold">
                {assignedRescues.filter(r => r.status !== 'completed' && r.status !== 'rejected').length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Active Missions
              </Typography>
            </Box>
          </Grid>
        </Grid>
        
        <Typography variant="subtitle1" fontWeight="bold" mt={3} mb={2}>
          Recent Rescue History
        </Typography>
        <List>
          {rescueHistory.map((rescue) => (
            <ListItem key={rescue.id} divider>
              <ListItemIcon>
                <History />
              </ListItemIcon>
              <ListItemText 
                primary={`${rescue.animalType} - ${rescue.id}`}
                secondary={`${rescue.date} - ${rescue.outcome}`}
              />
              <Chip 
                label={rescue.status.replace('_', ' ').toUpperCase()} 
                color={rescue.status === 'completed' ? 'success' : 'default'}
                size="small"
              />
            </ListItem>
          ))}
        </List>
      </Item>

      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}>
        <Alert onClose={() => setSnackbar(prev => ({ ...prev, open: false }))} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* 8️⃣ VOLUNTEER PROFILE & AVAILABILITY */}
      <Item>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
            👤 Volunteer Profile & Availability
          </Typography>
          <Button 
            startIcon={<Edit />} 
            onClick={() => setProfileDialogOpen(true)}
          >
            Edit Profile
          </Button>
        </Box>
        
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" fontWeight="bold" mb={2}>
              Personal Information
            </Typography>
            <Typography variant="body2" paragraph>
              <strong>Name:</strong> {volunteerData.name}<br />
              <strong>ID:</strong> {volunteerData.id}<br />
              <strong>NGO:</strong> {volunteerData.ngo}<br />
              <strong>Status:</strong> <Chip label={volunteerData.availability} color="success" size="small" />
            </Typography>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" fontWeight="bold" mb={2}>
              Preferences & Settings
            </Typography>
            <Typography variant="body2" paragraph>
              <strong>Preferred Animals:</strong> Dogs, Cats<br />
              <strong>Available Hours:</strong> 9 AM - 6 PM<br />
              <strong>Emergency Contact:</strong> +1 234-567-8900<br />
              <strong>Location Range:</strong> 15 km radius
            </Typography>
          </Grid>
        </Grid>
      </Item>

      {/* Status Update Dialog */}
      <Dialog open={statusDialogOpen} onClose={() => setStatusDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Update Rescue Status</DialogTitle>
        <DialogContent>
          <FormControl fullWidth margin="normal">
            <InputLabel>New Status</InputLabel>
            <Select value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="on_the_way">On The Way</MenuItem>
              <MenuItem value="reached_location">Reached Location</MenuItem>
              <MenuItem value="animal_rescued">Animal Rescued</MenuItem>
              <MenuItem value="handed_to_shelter">Handed to Shelter/Vet</MenuItem>
              <MenuItem value="completed">Completed</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleStatusUpdate} variant="contained">Update</Button>
        </DialogActions>
      </Dialog>

      {/* Communication Dialog */}
      <Dialog open={communicationDialogOpen} onClose={() => setCommunicationDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Send Message</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Your Message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            margin="normal"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCommunicationDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSendMessage} variant="contained" startIcon={<Send />}>
            Send
          </Button>
        </DialogActions>
      </Dialog>

      {/* Profile Dialog */}
      <Dialog open={profileDialogOpen} onClose={() => setProfileDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Edit Volunteer Profile</DialogTitle>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField fullWidth label="Name" defaultValue={volunteerData.name} margin="normal" />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField fullWidth label="Emergency Contact" margin="normal" />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth margin="normal">
                <InputLabel>Availability Status</InputLabel>
                <Select defaultValue={volunteerData.availability}>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                  <MenuItem value="busy">Busy</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Preferred Animal Types"
                defaultValue="Dogs, Cats, Birds"
                margin="normal"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setProfileDialogOpen(false)}>Cancel</Button>
          <Button onClick={() => setProfileDialogOpen(false)} variant="contained">Save Changes</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default VolunteerDashboard;