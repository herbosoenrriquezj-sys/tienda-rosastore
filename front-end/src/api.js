import axios from 'axios';

const API = `${import.meta.env.VITE_API_URL}/api`;

// Envía el token de sesión en cada petición a nuestra API
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('rosastore_token');
  if (token && config.url?.startsWith(API)) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Si la sesión venció, volver al login
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    if (error.response?.status === 401 && url.startsWith(API) && !url.endsWith('/auth/login')) {
      localStorage.removeItem('rosastore_token');
      localStorage.removeItem('rosastore_user');
      window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);
