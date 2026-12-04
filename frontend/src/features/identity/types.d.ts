export interface UserDto {
    userId: number;
    username: string;
    role: 'OWNER' | 'MANAGER' | 'EMPLOYEE';
    createdAt: string;
}
export interface LoginRequest {
    username: string;
    password: string;
}
export interface RegisterRequest {
    username: string;
    password: string;
    role: 'OWNER' | 'MANAGER' | 'EMPLOYEE';
}
//# sourceMappingURL=types.d.ts.map