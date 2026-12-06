import { fetchWithCookies } from '@/utils/fetchWithCookies';

// API base URL from environment variable (process.env for TypeScript compatibility)
// Falls back to localhost if not set
const API_BASE_URL = (process.env.VITE_API_BASE_URL as string) || 'http://localhost:8080';

// API client functions for product module endpoints
export const fetchProducts = () =>
  fetchWithCookies(`${API_BASE_URL}/api/products`).then(r => r.json());

export const createProduct = (name: string, shopId: number) =>
  fetchWithCookies(`${API_BASE_URL}/api/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, shopId }),
  }).then(r => r.json());