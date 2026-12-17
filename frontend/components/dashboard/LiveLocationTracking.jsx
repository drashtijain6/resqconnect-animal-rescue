import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import MapIcon from '@mui/icons-material/Map';

const LiveLocationTracking = () => {
  // Mock data for animal and rescuer locations
  const animalLocation = "Lat: 34.0522, Lng: -118.2437"; // Example: Los Angeles coordinates
  const rescueTeamLocation = "Lat: 34.0600, Lng: -118.2500";
  const mapImageUrl = "https://via.placeholder.com/600x400?text=Map+View+Placeholder"; // Placeholder image

  return (
    <Box>
      <Typography variant="h5" component="h2" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
        4ï¸âƒ£ Live Location Tracking
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
        The dashboard includes a map view that shows:
      </Typography>
      <Paper elevation={2} sx={{ p: 2, mb: 2, display: 'flex', alignItems: 'center' }}>
        <MapIcon sx={{ mr: 1, color: 'info.main' }} />
        <Typography variant="body1">
          Animal in Distress: <span style={{ fontWeight: 'bold' }}>{animalLocation}</span>
        </Typography>
      </Paper>
      <Paper elevation={2} sx={{ p: 2, mb: 3, display: 'flex', alignItems: 'center' }}>
        <MapIcon sx={{ mr: 1, color: 'info.main' }} />
        <Typography variant="body1">
          Rescue Team Movement: <span style={{ fontWeight: 'bold' }}>{rescueTeamLocation}</span>
        </Typography>
      </Paper>
      <Box sx={{ width: '100%', height: 400, bgcolor: 'grey.200', display: 'flex', justifyContent: 'center', alignItems: 'center', borderRadius: 1, overflow: 'hidden' }}>
        {/* In a real application, this would be an embedded map component (e.g., Leaflet, Google Maps) */}
        <img src={mapImageUrl} alt="Map Placeholder" style={{ maxWidth: '100%', height: 'auto' }} />
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        This is crucial for time-sensitive animal rescues.
      </Typography>
    </Box>
  );
};

export default LiveLocationTracking;