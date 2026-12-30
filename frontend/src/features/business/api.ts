import { fetchWithCookies, apiRequest } from '@/utils/fetchWithCookies';

// API client functions for business module endpoints
// Backend contracts to be implemented:
// - GET  /api/v1/business         -> BusinessDto[] (list businesses)
// - POST /api/v1/business         -> create business
// - GET  /api/v1/business/:id     -> BusinessDto (detail)
// - GET  /api/v1/business/:id/shops -> ShopDto[] (shops in business)

// Types aligned with backend DTOs for business module

export interface BusinessDto {
  businessId: number
  name: string
  ownerId: number | null
  createdAt: string
}

export interface ShopDto {
  shopId: number
  name: string
  businessId: number
  timezone: string | null
  createdAt: string
}

export const fetchBusinesses = () => apiRequest<BusinessDto[]>('/api/v1/business')

export const createBusiness = (name: string) =>
  apiRequest<BusinessDto>('/api/v1/business', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  })

export const fetchBusiness = (businessId: number) =>
  apiRequest<BusinessDto>(`/api/v1/business/${businessId}`)

export const fetchShopsByBusiness = (businessId: number) =>
  apiRequest<ShopDto[]>(`/api/v1/business/${businessId}/shops`)