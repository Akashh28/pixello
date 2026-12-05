import axios from 'axios';

// Single configured client. Phase 3 will attach the JWT here.
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', timeout: 15000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pixello-token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
