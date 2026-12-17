// @/services/auth.service.js
import axios from 'axios';

class AuthService {
  async login(email, password) {
    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', {
        email,
        password
      });

      console.log('Login API Response:', response.data);
      
      // ✅ CRITICAL: Save the token to localStorage
      if (response.data.token || response.data.accessToken) {
        const token = response.data.token || response.data.accessToken;
        localStorage.setItem('token', token);
        console.log('✅ Token saved to localStorage:', token.substring(0, 20) + '...');
        
        // Also save user data if available
        if (response.data.user) {
          localStorage.setItem('user', JSON.stringify(response.data.user));
        }
        
        // Save refresh token if available
        if (response.data.refreshToken) {
          localStorage.setItem('refreshToken', response.data.refreshToken);
        }
      } else {
        console.error('❌ No token found in response:', response.data);
        throw new Error('Authentication failed: No token received');
      }
      
      return response.data;
    } catch (error) {
      console.error('Auth service error:', error.response?.data || error.message);
      throw error;
    }
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('refreshToken');
  }

  getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  getToken() {
    return localStorage.getItem('token');
  }
}

export default new AuthService();