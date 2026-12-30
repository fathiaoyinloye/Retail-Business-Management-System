// API client functions for Phase 3 administration (users, managers, attendants).
// Backend contracts (UserController / ShopController / AttendantProfileController):
//   GET    /api/v1/users?businessId={id}                    -> UserDto[] (owner only)
//   POST   /api/v1/users                <- CreateUserRequest -> UserDto (201, owner only)
//   POST   /api/v1/shops/{shopId}/managers/{userId}         -> ShopDto (owner only)
//   DELETE /api/v1/shops/{shopId}/managers/{userId}         -> ShopDto (owner only)
//   GET    /api/v1/attendant-profiles?shopId={id}           -> AttendantProfileDto[] (owner only)
//   POST   /api/v1/attendant-profiles <- CreateAttendantProfileRequest -> AttendantProfileDto (201, owner only)
// Passwords/PINs are hashed on the backend and never returned by any endpoint.
import { apiRequest } from '../../utils/fetchWithCookies';
export const fetchUsers = (businessId) => apiRequest(`/api/v1/users?businessId=${businessId}`);
export const createUser = (request) => apiRequest(`/api/v1/users`, {
    method: 'POST',
    body: JSON.stringify(request),
});
export const assignManager = (shopId, userId) => apiRequest(`/api/v1/shops/${shopId}/managers/${userId}`, {
    method: 'POST',
});
export const removeManager = (shopId, userId) => apiRequest(`/api/v1/shops/${shopId}/managers/${userId}`, {
    method: 'DELETE',
});
export const fetchAttendantProfiles = (shopId) => apiRequest(`/api/v1/attendant-profiles?shopId=${shopId}`);
export const createAttendantProfile = (request) => apiRequest(`/api/v1/attendant-profiles`, {
    method: 'POST',
    body: JSON.stringify(request),
});
//# sourceMappingURL=api.js.map