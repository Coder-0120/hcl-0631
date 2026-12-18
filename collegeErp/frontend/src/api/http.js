import axios from 'axios';

export const TOKEN_KEY = 'collegeerp.jwt';
export const USER_KEY = 'collegeerp.user';

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1',
  headers: { Accept: 'application/json' },
  timeout: 20000,
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (config.data && !(config.data instanceof FormData)) {
    config.headers['Content-Type'] = 'application/json';
  }
  return config;
});

let handlingUnauthorized = false;
http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !handlingUnauthorized) {
      handlingUnauthorized = true;
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.dispatchEvent(new CustomEvent('collegeerp:unauthorized'));
      window.setTimeout(() => { handlingUnauthorized = false; }, 1200);
    }
    return Promise.reject(error);
  },
);

export function getErrorMessage(error) {
  const data = error?.response?.data;
  if (typeof data === 'string') return data;
  if (Array.isArray(data?.errors)) {
    const messages = data.errors.map((item) => item?.defaultMessage || item?.message || item?.field).filter(Boolean);
    if (messages.length) return messages.join(' · ');
  }
  if (data?.errors && typeof data.errors === 'object') {
    return Object.values(data.errors).flat().join(' · ');
  }
  if (data?.detail) return data.detail;
  if (data?.message) return data.message;
  if (data?.error) return data.error;
  if (error?.response?.status === 403) return 'You do not have permission to perform this action.';
  if (error?.response?.status === 404) return 'The requested record could not be found.';
  if (error?.response?.status >= 500) return 'The server could not complete this request. Please try again.';
  if (error?.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
  if (!error?.response) return 'Could not connect to CollegeERP. Check that the backend is running.';
  return 'The request could not be completed. Review the submitted information.';
}
