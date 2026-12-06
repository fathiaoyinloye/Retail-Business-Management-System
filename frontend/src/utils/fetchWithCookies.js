// Utility function for fetch that includes credentials (session cookies)
// This ensures the frontend sends session cookies with API requests
// to maintain server-side session authentication
export const fetchWithCookies = (input, init) => {
    const defaults = {
        credentials: 'include', // Send session cookies with the request
        headers: {
            'Content-Type': 'application/json',
            ...(init?.headers || {}),
        },
        ...init,
    };
    return fetch(input, defaults);
};
//# sourceMappingURL=fetchWithCookies.js.map