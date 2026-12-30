import { apiRequest, fetchWithCookies } from '../../utils/fetchWithCookies';

// API client functions for identity module endpoints.
// Backend contract (AuthController):
//   POST /api/v1/auth/login    <- { username, password } -> SessionResponse (200) | ErrorResponse (401)
//   GET  /api/v1/auth/session  -> SessionResponse { authenticated, user, csrfToken } | 401
//   POST /api/v1/auth/logout   -> SessionResponse { authenticated: false }
//
// Sessions are server-side (HttpOnly cookie); the XSRF-TOKEN cookie is read by
// fetchWithCookies() and echoed back in the X-CSRF-TOKEN header on mutations.
// User administration lives in features/staff/api.ts.

export const login = (credentials: { username: string; password: string }) =>
  apiRequest<any>(`/api/v1/auth/login`, {
    method: 'POST',
    body: JSON.stringify(credentials),
  });

export const logout = async () => {
  try {
    await fetchWithCookies(`/api/v1/auth/logout`, { method: 'POST' });
  } catch {
    // Network failure on logout is non-critical; the local session state is cleared by the caller.
  }
};

export const fetchSession = () => apiRequest<any>(`/api/v1/auth/session`);
