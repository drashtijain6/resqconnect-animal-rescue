import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

// Create axios instance with auth headers
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('resq_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Dashboard Summary
export const getDashboardSummary = async () => {
  const response = await api.get('/api/v1/volunteer/summary');
  return response.data;
};

// Nearby Rescue Alerts
export const getNearbyAlerts = async () => {
  const response = await api.get('/api/v1/volunteer/alerts/nearby');
  return response.data;
};

// Assigned Cases
export const getAssignedCases = async () => {
  const response = await api.get('/api/v1/volunteer/cases/assigned');
  return response.data;
};

// Accept Case
export const acceptCase = async (rescueId) => {
  const response = await api.post(`/api/v1/volunteer/cases/${rescueId}/accept`);
  return response.data;
};

// Update Case Status
export const updateCaseStatus = async (rescueId, status) => {
  const response = await api.patch(`/api/v1/volunteer/cases/${rescueId}/status`, { status });
  return response.data;
};

// Get Charts Data
export const getChartsData = async () => {
  const response = await api.get('/api/v1/volunteer/charts');
  return response.data;
};

// Get Activity Feed
export const getActivityFeed = async () => {
  const response = await api.get('/api/v1/volunteer/activity');
  return response.data;
};

// Get Volunteer Profile
export const getVolunteerProfile = async () => {
  const response = await api.get('/api/v1/volunteer/profile');
  return response.data;
};

// Update Volunteer Profile
export const updateVolunteerProfile = async (profileData) => {
  const response = await api.patch('/api/v1/volunteer/profile', profileData);
  return response.data;
};

// Upload Proof (for file uploads)
export const uploadProof = async (rescueId, formData) => {
  const response = await api.post(`/api/v1/volunteer/cases/${rescueId}/upload-proof`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

// Get Rescue with Media
export const getRescueWithMedia = async (rescueId) => {
  const response = await api.get(`/api/v1/volunteer/cases/${rescueId}/details`);
  return response.data;
};
