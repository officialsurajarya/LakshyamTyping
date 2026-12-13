import axios from 'axios';

const rawApiUrl = import.meta.env.VITE_API_URL;
const isFileProtocol = typeof window !== 'undefined' && window.location.protocol === 'file:';
const isBrowserNonLocal =
  typeof window !== 'undefined' &&
  !isFileProtocol &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1';
const pointsToLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(rawApiUrl || '');

const API_URL = isFileProtocol
  ? rawApiUrl && !pointsToLocalhost
    ? rawApiUrl
    : 'https://lakshyamtyping.vercel.app/api'
  : rawApiUrl && !(isBrowserNonLocal && pointsToLocalhost)
  ? rawApiUrl
  : '/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('tm_auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('tm_auth_token');
    }
    return Promise.reject(error);
  }
);

export const getCertificatePdfUrl = (certificateId) => {
  const base = API_URL.endsWith('/') ? API_URL.slice(0, -1) : API_URL;
  return `${base}/certificates/${encodeURIComponent(certificateId)}/pdf`;
};

export default api;
