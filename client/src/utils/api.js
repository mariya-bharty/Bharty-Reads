// =============================================================
//  Axios instance – one place to configure the API base URL
//  and automatically attach the JWT to every request.
// =============================================================
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
});

// Attach the stored token (if any) to every outgoing request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('br_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Small helper to pull a friendly error message from any
// Axios or server error shape.
export function getErrorMessage(error, fallback = 'Something went wrong.') {
  return (
    (error.response && error.response.data && error.response.data.error) ||
    error.message ||
    fallback
  );
}

export default api;
