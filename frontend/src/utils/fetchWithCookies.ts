// Utility function for fetch that includes credentials (session cookies)
// This ensures the frontend sends session cookies with API requests
// to maintain server-side session authentication

export const fetchWithCookies = (
  input: RequestInfo,
  init?: RequestInit & { body?: BodyInit }
) => {
  const defaults: RequestInit = {
    credentials: 'include', // Send session cookies with the request
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
    ...init,
  };

  return fetch(input, defaults);
};