import { fetchWithCookies } from '@/utils/fetchWithCookies';

// API base URL from environment variable (process.env for TypeScript compatibility)
// Falls back to localhost if not set
const API_BASE_URL = (process.env.VITE_API_BASE_URL as string) || 'http://localhost:8080';

// API client functions for shop module endpoints
export const fetchShops = (businessId?: number) =>
  fetchWithCookies(`${API_BASE_URL}/api/shops${businessId !== undefined ? `?businessId=${businessId}` : ''}`).then(
    r => r.json()
  );

export const createShop = (name: string, businessId: number) =>
  fetchWithCookies(`${API_BASE_URL}/api/shops`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, businessId }),
  }).then(r => r.json());