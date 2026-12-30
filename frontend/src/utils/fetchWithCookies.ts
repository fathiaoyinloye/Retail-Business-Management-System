// Utility function for fetch that includes credentials (session cookies)
// This ensures the frontend sends session cookies with API requests
// to maintain server-side session authentication
// Also includes CSRF token when available (for cookie-based CSRF with Spring Security)

export class ApiError extends Error {
  status: number
  code?: string

  constructor(message: string, status: number, code?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

export const fetchWithCookies = (
  input: RequestInfo,
  init?: RequestInit & { body?: BodyInit }
) => {
  // Extract CSRF token from cookie if available.
  // Spring Security with CookieCsrfTokenRepository.withHttpOnlyFalse()
  // stores the token in a cookie named 'XSRF-TOKEN'.
  let csrfToken = '';
  if (typeof document !== 'undefined') {
    const cookies = document.cookie ? document.cookie.split('; ') : [];
    csrfToken = cookies.find((row: string) => row.startsWith('XSRF-TOKEN='))?.split('=')[1] || '';
  }

  const defaults: RequestInit = {
    credentials: 'include', // Send session cookies with the request
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
      ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
    },
    ...init,
  };

  return fetch(input, defaults);
};

/** Perform an API request and parse the JSON response.
 *  Centralised error handling: any non-2xx response throws an ApiError with
 *  the backend's human-readable `message` (ApiError contract) when available.
 *  401 responses are tagged so the UI can direct the user to sign in again.
 */
export const apiRequest = async <T>(
  input: RequestInfo,
  init?: RequestInit & { body?: BodyInit }
): Promise<T> => {
  const response = await fetchWithCookies(input, init);

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const message =
      (data && typeof data.message === 'string' && data.message) ||
      (response.status === 401
        ? 'Your session has expired or you are not signed in. Please sign in again.'
        : response.status === 403
          ? 'You do not have permission to perform this action.'
          : `Request failed (HTTP ${response.status}). Please try again.`);
    const code = data && typeof data.code === 'string' ? data.code : undefined;
    throw new ApiError(message, response.status, code);
  }

  return response.json() as Promise<T>;
};
