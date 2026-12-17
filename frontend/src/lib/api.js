import axios from 'axios';

export const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL || "http://localhost:5000/api/v1";

// Auth API endpoints
export const API_ENDPOINTS = {
  REGISTER: '/auth/register',
  LOGIN: '/auth/login',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password',
  ME: '/auth/me',
  LOGOUT: '/auth/logout'
};

// Create axios instance with base URL
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true
});


// Ensure baseURL is always set correctly
if (!api.defaults.baseURL) {
  api.defaults.baseURL = API_BASE_URL;
}

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    // Ensure baseURL is set on every request
    if (!config.baseURL) {
      config.baseURL = API_BASE_URL;
    }
    
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log the full URL for debugging
    const fullUrl = config.baseURL ? (config.baseURL + config.url) : config.url;
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    console.log('Base URL:', config.baseURL);
    console.log('Full URL:', fullUrl);
    
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', {
      message: error.message,
      url: error.config?.url,
      fullUrl: error.config?.baseURL + error.config?.url,
      status: error.response?.status,
      data: error.response?.data
    });
    return Promise.reject(error);
  }
);

export default api;

export function getAuthToken() {
  // Check both possible keys
  return localStorage.getItem("resq_token") || localStorage.getItem("token");
}

export function getAuthHeaders() {
  const token = getAuthToken();
  return token
    ? {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      }
    : {
        "Content-Type": "application/json",
      };
}

// Function to handle forgot password request
export async function forgotPassword(email) {
  const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.FORGOT_PASSWORD}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Failed to send reset email');
  }

  return await response.json();
}

// Function to handle password reset
export async function resetPassword(token, newPassword) {
  const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.RESET_PASSWORD}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ token, new_password: newPassword }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Failed to reset password');
  }

  return await response.json();
}

export async function apiRequest(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  const defaultHeaders = getAuthHeaders();

  // Don't add Content-Type header if body is FormData (let browser set it)
  let headers = defaultHeaders;
  if (!(options.body instanceof FormData)) {
    headers = {
      ...defaultHeaders,
      ...(options.headers || {}),
    };
  } else {
    // Remove Content-Type for FormData so browser sets it with boundary
    const { 'Content-Type': _, ...headersWithoutContentType } = defaultHeaders;
    headers = {
      ...headersWithoutContentType,
      ...(options.headers || {}),
    };
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const data = isJson ? await response.json().catch(() => null) : null;

  if (!response.ok) {
    const message =
      (data && data.detail) ||
      data?.message ||
      response.statusText ||
      "Request failed";
    throw new Error(message);
  }

  // If response has a data property, return that (for API responses with {status, data} structure)
  // Otherwise return the whole response
  return data?.data !== undefined ? data.data : data;
}



