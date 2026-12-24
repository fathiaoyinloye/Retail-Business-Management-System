import { fetchWithCookies } from '@/utils/fetchWithCookies';
// API calls use relative /api/... paths for production compatibility.
// The browser resolves these against the same origin as the frontend.
// VITE_API_BASE_URL is no longer prepended to API paths.
// API client functions for product module endpoints
export const fetchProducts = () => fetchWithCookies(`/api/products`).then(r => r.json());
export const createProduct = (name, shopId) => fetchWithCookies(`/api/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, shopId }),
}).then(r => r.json());
//# sourceMappingURL=api.js.map