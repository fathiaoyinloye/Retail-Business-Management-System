// TypeScript types aligned with backend DTOs for user/attendant administration.
// Backend contracts:
//   UserDto             { userId, username, role, shopId, businessId, createdAt }
//   CreateUserRequest   { username, password, role: 'MANAGER' | 'EMPLOYEE', businessId, shopId }
//                       (password is hashed on the backend and never returned)
//   AttendantProfileDto { attendantProfileId, userId, username, shopId, createdAt }
//   CreateAttendantProfileRequest { userId, shopId, pin }
//                       (PIN is hashed on the backend and never returned)

export interface UserDto {
  userId: number
  username: string
  role: string
  shopId: number | null
  businessId: number | null
  createdAt: string
}

export interface CreateUserRequest {
  username: string
  password: string
  role: 'MANAGER' | 'EMPLOYEE'
  businessId: number
  shopId: number
}

export interface AttendantProfileDto {
  attendantProfileId: number
  userId: number
  username?: string | null
  shopId: number
  createdAt: string
}

export interface CreateAttendantProfileRequest {
  userId: number
  shopId: number
  pin: string
}
