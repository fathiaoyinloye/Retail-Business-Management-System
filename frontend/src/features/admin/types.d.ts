export interface UserDto {
    userId: number;
    username: string;
    role: string;
    shopId: number | null;
    businessId: number | null;
    createdAt: string;
}
export interface CreateUserRequest {
    username: string;
    password: string;
    role: 'MANAGER' | 'EMPLOYEE';
    businessId: number;
    shopId: number;
}
export interface AttendantProfileDto {
    attendantProfileId: number;
    userId: number;
    username?: string | null;
    shopId: number;
    createdAt: string;
}
export interface CreateAttendantProfileRequest {
    userId: number;
    shopId: number;
    pin: string;
}
//# sourceMappingURL=types.d.ts.map