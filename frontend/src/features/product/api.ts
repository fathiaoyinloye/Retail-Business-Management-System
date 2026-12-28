import { fetchWithCookies } from '@/utils/fetchWithCookies';

// API calls use relative /api/... paths for production compatibility.
// The browser resolves these against the same origin as the frontend.
// VITE_API_BASE_URL is no longer prepended to API paths.

// API client functions for product module endpoints
export const fetchProducts = () =>
  fetchWithCookies(`/api/products`).then(r => r.json());

export const createProduct = (name: string, businessId: number) =>
  fetchWithCookies(`/api/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, businessId }),
  }).then(r => r.json());

export const fetchProductVariations = (businessId: number) =>
  fetchWithCookies(`/api/product-variations?businessId=${businessId}`).then(
    r => r.json()
  );

export const createProductVariation = (
  businessId: number,
  productId: number,
  dimensionType: string,
  dimensionValue: string
) =>
  fetchWithCookies(`/api/product-variations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ businessId, productId, dimensionType, dimensionValue }),
  }).then(r => r.json());

export const fetchShopVariationPricing = (
  shopId: number,
  productId: number,
  variationId: number
) =>
  fetchWithCookies(
    `/api/shop-variation-pricing?shopId=${shopId}&productId=${productId}&variationId=${variationId}`
  ).then(r => r.json());

export const assignShopVariationPricing = (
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