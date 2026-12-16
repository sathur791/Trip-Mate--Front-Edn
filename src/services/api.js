import axios from 'axios';

const cleanedBase = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const rawBase =
  cleanedBase && !cleanedBase.endsWith('/api') ? `${cleanedBase}/api` : cleanedBase;
const api = axios.create({ baseURL: rawBase || undefined });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => {
    if (typeof r.data === 'string' && r.data.trimStart().startsWith('<')) {
      return Promise.reject({
        response: {
          data: {
            message: rawBase
              ? 'Server returned HTML instead of JSON. Check VITE_API_URL.'
              : 'Backend API URL (VITE_API_URL) is not configured.',
          },
        },
      });
    }
    return r;
  },
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      window.location.assign('/login');
    }
    return Promise.reject(error);
  },
);

export const message = (e) =>
  e?.response?.data?.message ||
  (!rawBase
    ? 'Backend API URL (VITE_API_URL) is not configured.'
    : 'Cannot reach the server. Try again.');
export default api;
