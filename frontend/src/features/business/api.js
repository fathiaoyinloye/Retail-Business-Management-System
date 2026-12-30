import { apiRequest } from '@/utils/fetchWithCookies';
export const fetchBusinesses = () => apiRequest('/api/v1/business');
export const createBusiness = (name) => apiRequest('/api/v1/business', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
});
export const fetchBusiness = (businessId) => apiRequest(`/api/v1/business/${businessId}`);
export const fetchShopsByBusiness = (businessId) => apiRequest(`/api/v1/business/${businessId}/shops`);
//# sourceMappingURL=api.js.map