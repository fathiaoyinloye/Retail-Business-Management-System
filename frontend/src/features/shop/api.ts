import { fetchWithCookies } from '@/utils/fetchWithCookies';

// API calls use relative /api/... paths for production compatibility.
// The browser resolves these against the same origin as the frontend.
// VITE_API_BASE_URL is no longer prepended to API paths.

// API client functions for shop module endpoints
export const fetchShops = (businessId?: number) =>
  fetchWithCookies(`/api/shops${businessId !== undefined ? `?businessId=${businessId}` : ''}`).then(
    r => r.json()
  );

export const createShop = (name: string, businessId: number) =>
  fetchWithCookies(`/api/shops`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, businessId }),
  }).then(r => r.json());

export const fetchShopPricing = (shopId: number) =>
  fetchWithCookies(`/api/shop-variation-pricing/shop/${shopId}`).then(
    r => r.json()
  );

export const assignShopPricing = (
  shopId: number,
  businessId: number,
  productId: number,
  variationId: number,
  costPrice: number,
  minSellingPrice: number
) =>
  fetchWithCookies(`/api/shop-variation-pricing`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ shopId, businessId, productId, variationId, costPrice, minSellingPrice }),
  }).then(r => r.json());