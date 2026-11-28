import axios from 'axios';

export const TOKEN_KEY = 'tasklane_token';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token is rejected on a protected call, tell the app to sign the user out.
client.interceptors.response.use(
  (res) => res,
  (error) => {
    const isAuthCall = /\/auth\/(login|register)/.test(error.config?.url || '');
    if (error.response?.status === 401 && !isAuthCall) {
      window.dispatchEvent(new Event('auth:expired'));
    }
    return Promise.reject(error);
  }
);

export default client;
