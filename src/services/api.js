import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use((r) => r, (error) => {
  if (error.response?.status === 401 && localStorage.getItem('token')) {
    localStorage.removeItem('token');
    window.location.assign('/login');
  }
  return Promise.reject(error);
});
export const message = (e) => e.response?.data?.message || 'Cannot reach the server. Try again.';
export default api;
