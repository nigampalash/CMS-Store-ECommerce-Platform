import axios from 'axios';

const getBaseUrl = () => {
  // If rendering server-side, call backend container internally
  if (typeof window === 'undefined') {
    return process.env.NEXT_SERVER_API_URL || 'http://backend:5000/api';
  }
  // If rendering client-side in browser, call relative /api through Nginx
  return '/api';
};

const api = axios.create({
  baseURL: getBaseUrl(),
  headers: {
    'Content-Type': 'application/json'
  }
});

// Automatically inject JWT tokens on browser requests
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined' && config.headers) {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
