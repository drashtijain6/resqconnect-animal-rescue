// In your ngo.service.js file, update getNgoProfile function:

import axios from 'axios';

// Create axios instance with interceptors
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000
});

// Add request interceptor to include token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token') || sessionStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    console.warn('No authentication token found for request:', config.url);
  }
  return config;
});

// Add response interceptor to handle errors
api.interceptors.response.use(
  response => response,
  error => {
    // You can handle global errors here if needed
    return Promise.reject(error);
  }
);

export const getNgoProfile = () => {
  console.log('Fetching NGO profile with token:', localStorage.getItem('token')?.substring(0, 20) + '...');
  return api.get('/ngo/profile');
};