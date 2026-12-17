import axios from 'axios';

const API_URL = 'http://localhost:5000/api/ngo';

export const getNgoProfile = () => {
  const token = localStorage.getItem('token');

  return axios.get(`${API_URL}/profile`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
};
