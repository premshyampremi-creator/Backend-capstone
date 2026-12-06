import axios from 'axios';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5001/api'
).replace(/\/+$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => {
    if (
      typeof response.data === 'string' &&
      response.data.trim().startsWith('<')
    ) {
      return Promise.reject(
        new Error(
          'Received HTML instead of JSON from API. Verify VITE_API_URL points to your deployed backend /api URL.'
        )
      );
    }
    return response.data;
  },
  (error) => {
    const status = error.response?.status;
    const reqUrl = error.config?.url || '';
    const isAuthAttempt =
      reqUrl.includes('/auth/login') || reqUrl.includes('/auth/register');

    if (status === 401 && !isAuthAttempt) {
      localStorage.removeItem('token');
      window.dispatchEvent(new CustomEvent('carnival:unauthorized'));
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    }

    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred';

    const normalized = new Error(message);
    normalized.status = status;
    return Promise.reject(normalized);
  }
);

export default api;
