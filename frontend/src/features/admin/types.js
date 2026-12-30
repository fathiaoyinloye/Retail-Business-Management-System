// TypeScript types aligned with backend DTOs for user/attendant administration.
// Backend contracts:
//   UserDto             { userId, username, role, shopId, businessId, createdAt }
//   CreateUserRequest   { username, password, role: 'MANAGER' | 'EMPLOYEE', businessId, shopId }
//                       (password is hashed on the backend and never returned)
//   AttendantProfileDto { attendantProfileId, userId, username, shopId, createdAt }
//   CreateAttendantProfileRequest { userId, shopId, pin }
//                       (PIN is hashed on the backend and never returned)
export {};
//# sourceMappingURL=types.js.map