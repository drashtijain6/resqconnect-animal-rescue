import axios from 'axios';

const API_URL = 'http://localhost:5000/api/v1/auth';

// Apply existing token from storage to axios defaults (handles page reloads)
const existingToken = localStorage.getItem('token') || localStorage.getItem('resq_token');
if (existingToken) {
  axios.defaults.headers.common['Authorization'] = `Bearer ${existingToken}`;
}

// Register user
const register = async (userData) => {
  try {
    const response = await axios.post(`${API_URL}/register`, {
      name: userData.fullName,
      email: userData.email,
      password: userData.password,
      phone: userData.phone || ''
    });
    const payload = response.data.data || response.data;
    const user = payload.user || response.data.user;
    const token = payload.accessToken || payload.token || response.data.token;

    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('resq_user', JSON.stringify(user));
    }
    if (token) {
      localStorage.setItem('token', token);
      localStorage.setItem('resq_token', token);
      // set axios default header so subsequent requests include authorization
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }

    return { user, token, redirectUrl: payload.redirectUrl };
  } catch (error) {
    console.error('Registration error:', error);
    throw error.response?.data || { message: 'Registration failed' };
  }
};

// Login user
const login = async (email, password) => {
  try {
    const response = await axios.post(`${API_URL}/login`, {
      email,
      password
    });
    const payload = response.data.data || response.data;
    const user = payload.user || response.data.user;
    const token = payload.accessToken || payload.token || response.data.token;
    const redirectUrl = payload.redirectUrl;

    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('resq_user', JSON.stringify(user));
    }
    if (token) {
      localStorage.setItem('token', token);
      localStorage.setItem('resq_token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }

    return { user, token, redirectUrl };
  } catch (error) {
    console.error('Login error:', error);
    throw error.response?.data || { message: 'Login failed' };
  }
};

// Logout user
const logout = () => {
  localStorage.removeItem('user');
  localStorage.removeItem('token');
  localStorage.removeItem('resq_user');
  localStorage.removeItem('resq_token');
  delete axios.defaults.headers.common['Authorization'];
};

// Get current user
const getCurrentUser = () => {
  return JSON.parse(localStorage.getItem('user'));
};

// Get auth token
const getAuthToken = () => {
  return localStorage.getItem('token');
};

export default {
  register,
  login,
  logout,
  getCurrentUser,
  getAuthToken
};
