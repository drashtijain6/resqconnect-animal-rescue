import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { getAuthToken } from '@/utils/auth';
import { Box, Typography, Card, CardContent, Grid, Chip } from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';

const TopInformationSection = () => {
  const [ngoName, setNgoName] = useState('');
  const [accountStatus, setAccountStatus] = useState('Active'); // Can be Active/Verified
  const [notificationCount, setNotificationCount] = useState(0);

  useEffect(() => {
    const loadNgoInfo = async () => {
      try {
        const stored = localStorage.getItem('user');
        const token = getAuthToken();

        // put token on axios defaults if found
        if (token) axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.organization_name || parsed.organizationName || parsed.organization) {
            setNgoName(parsed.organization_name || parsed.organizationName || parsed.organization);
          }
        }

        if (!token) {
          console.debug('No auth token present; skipping NGO profile fetch');
          return;
        }

        const resp = await axios.get('http://localhost:5000/api/v1/ngo/profile', {
          headers: { Authorization: `Bearer ${token}` }
        });

        // Handle several possible response shapes
        // 1) raw object: { organization_name, status }
        // 2) wrapped: { status: 'success', data: { ngo: { organization_name } } }
        // 3) wrapped: { status: 'success', data: { organization_name } }
        const body = resp?.data;
        if (!body) return;

        if (body.organization_name) {
          setNgoName(body.organization_name);
        } else if (body.data && body.data.organization_name) {
          setNgoName(body.data.organization_name);
        } else if (body.data && body.data.ngo && body.data.ngo.organization_name) {
          setNgoName(body.data.ngo.organization_name);
        } else if (body.organizationName) {
          setNgoName(body.organizationName);
        } else {
          console.debug('NGO profile returned unexpected payload', body);
        }
      } catch (err) {
        console.debug('Could not load NGO profile:', err?.response?.data || err.message);
      }
    };

    loadNgoInfo();
  }, []);

  return (
    <Box>
      <Typography variant="h5" component="h2" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
        1. Top Information Section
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