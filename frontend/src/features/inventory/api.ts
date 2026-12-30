// API client functions for inventory module endpoints
import { fetchWithCookies } from '@/utils/fetchWithCookies';

// API client functions for inventory module endpoints
export const fetchCurrentStock = (shopId: number, productId: number, variationId?: number) =>
  fetchWithCookies(`/api/current-stock?shopId=${shopId}&productId=${productId}${variationId !== undefined ? `&variationId=${variationId}` : ''}`).then(
    r => r.json()
  );

export const fetchStockMovements = (shopId: number, variationId?: number) =>
  fetchWithCookies(`/api/stock-movements?shopId=${shopId}${variationId !== undefined ? `&variationId=${variationId}` : ''}`).then(
    r => r.json()
  );

export const recordOpeningStock = (shopId: number, productId: number, quantity: number, userId: number, variationId?: number) =>
  fetchWithCookies(`/api/current-stock/opening`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ shopId, productId, quantity, userId, variationId }),
  }).then(r => r.json());

export const recordStockMovement = (movement: {
  shopId: number;
  productId: number;
  variationId?: number;
  deltaQuantity: number;
  reason: string;
  userId: number;
}) =>
  fetchWithCookies(`/api/stock-movements`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(movement),
  }).then(r => r.json());