import { fetchWithCookies } from '@/utils/fetchWithCookies';
// API calls use relative /api/... paths for production compatibility.
// The browser resolves these against the same origin as the frontend.
// VITE_API_BASE_URL is no longer prepended to API paths.
// API client functions for identity module endpoints
export const fetchUsers = () => fetchWithCookies(`/api/users`).then(r => r.json());
export const login = (credentials) => fetchWithCookies(`/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
}).then(r => r.json());
export const logout = () => fetchWithCookies(`/api/auth/logout`, {
    method: 'POST',
}).then(r => r.json());
//# sourceMappingURL=api.js.map