import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api/v1';

const getAuthHeaders = () => {
    const token = localStorage.getItem('resq_token');
    return {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    };
};

/**
 * NGO Dashboard & Management Services
 */
export const getDashboardSummary = async () => {
    try {
        const response = await axios.get(`${API_URL}/ngo/dashboard/summary`, getAuthHeaders());
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const getVolunteers = async () => {
    try {
        const response = await axios.get(`${API_URL}/volunteer`, getAuthHeaders());
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const updateVolunteerStatus = async (id, status) => {
    try {
        const response = await axios.patch(`${API_URL}/volunteer/${id}/status`, { status }, getAuthHeaders());
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const getDonations = async () => {
    try {
        const response = await axios.get(`${API_URL}/donate/history`, getAuthHeaders());
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};
