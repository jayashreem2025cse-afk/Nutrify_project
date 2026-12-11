import axios from 'axios';
import { clearAuthStorage, getStoredToken } from '../utils/auth';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

const axiosClient = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const message = error.response?.data?.message || error.response?.data;
      if (message === 'invalid token' || message === 'Unauthorized user') {
        clearAuthStorage();
        window.dispatchEvent(new Event('nutrify:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export function extractApiError(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. Please check your credentials or server connection.';
  }
  if (!error?.response) {
    return 'Unable to reach the Nutrify server. Make sure the backend is running.';
  }
  const data = error.response.data;
  if (typeof data === 'string' && data.trim()) return data;
  if (data?.message) return data.message;
  return fallback;
}

export default axiosClient;
