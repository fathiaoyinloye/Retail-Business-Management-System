import { fetchWithCookies } from '@/utils/fetchWithCookies';

// API base URL from environment variable (process.env for TypeScript compatibility)
// Falls back to localhost if not set
const API_BASE_URL = (process.env.VITE_API_BASE_URL as string) || 'http://localhost:8080';

// API client functions for identity module endpoints
export const fetchUsers = () => fetchWithCookies(`${API_BASE_URL}/api/users`).then(r => r.json());

export const login = (credentials: any) =>
  fetchWithCookies(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  }).then(r => r.json());

export const logout = () => fetchWithCookies(`${API_BASE_URL}/api/auth/logout`, {
  method: 'POST',
}).then(r => r.json());