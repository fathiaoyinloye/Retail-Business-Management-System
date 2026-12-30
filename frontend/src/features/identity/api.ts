import { fetchWithCookies, apiRequest } from '@/utils/fetchWithCookies';

// API client functions for identity module endpoints.
// Backend contract (AuthController):
//   POST /api/v1/auth/login    <- { username, password } -> SessionResponse (200) | ErrorResponse (401)
//   GET  /api/v1/auth/session  -> SessionResponse { authenticated, user, csrfToken } | 401
//   POST /api/v1/auth/logout   -> SessionResponse { authenticated: false}
//
// Sessions are server-side (HttpOnly cookie); the XSRF-TOKEN cookie is read by
// fetchWithCookies() and echoed back in the X-CSRF-TOKEN header on mutations.
// User administration lives in features/shop/api.ts.

export const login = (credentials: { username: string; password: string }) =>
  apiRequest<SessionResponse>(`/api/v1/auth/login`, {
    method: 'POST',
    body: JSON.stringify(credentials),
  });

export const logout = async () => {
  try {
    await apiRequest<SessionResponse>(`/api/v1/auth/logout`, { method: 'POST' });
  } catch {
    // Network failure on logout is non-critical; the local session state is cleared by the caller.
  }
};

export const fetchSession = () => apiRequest<SessionResponse>(`/api/v1/auth/session`);

export interface SessionUser {
  userId: number;
  username: string;
  role: 'OWNER' | 'MANAGER' | 'EMPLOYEE';
  businessId: number | null;
  shopId: number | null;
}

export interface SessionResponse {
  authenticated: boolean;
  user: SessionUser | null;
  csrfToken?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}