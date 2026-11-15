import axios from 'axios';

// Default to backend port 5223, or custom VITE_API_URL if configured
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5223';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor: attach bearer token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('clinic_archive_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle 401 Unauthorized globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('clinic_archive_token');
      localStorage.removeItem('clinic_archive_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const checkApiHealth = async () => {
  const response = await api.get('/api/health');
  return response.data;
};

export default api;
