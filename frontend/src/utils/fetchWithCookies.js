// Utility function for fetch that includes credentials (session cookies)
// This ensures the frontend sends session cookies with API requests
// to maintain server-side session authentication
// Also includes CSRF token when available (for cookie-based CSRF with Spring Security)
export const fetchWithCookies = (input, init) => {
    // Extract CSRF token from cookie if available.
    // Spring Security with CookieCsrfTokenRepository.withHttpOnlyFalse()
    // stores the token in a cookie named 'XSRF-TOKEN'.
    let csrfToken = '';
    if (typeof document !== 'undefined') {
        const cookies = document.cookie ? document.cookie.split('; ') : [];
        csrfToken = cookies.find((row) => row.startsWith('XSRF-TOKEN='))?.split('=')[1] || '';
    }
    const defaults = {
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
//# sourceMappingURL=fetchWithCookies.js.map