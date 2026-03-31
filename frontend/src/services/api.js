import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests if it exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle responses
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    throw error.response?.data || error.message;
  }
);

// Auth endpoints
export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/me'),
  updateRoutine: (workoutDays) => api.put('/auth/routine', { workoutDays }),
};

// Check-in endpoints
export const checkinAPI = {
  create: (data) => api.post('/checkin', data),
  getHistory: (params) => api.get('/checkin/history', { params }),
  update: (id, data) => api.put(`/checkin/${id}`, data),
};

// Stats endpoints
export const statsAPI = {
  getStats: () => api.get('/user/stats'),
};

export default api;
