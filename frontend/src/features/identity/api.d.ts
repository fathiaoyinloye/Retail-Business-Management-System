export declare const login: (credentials: {
    username: string;
    password: string;
}) => Promise<SessionResponse>;
export declare const logout: () => Promise<void>;
export declare const fetchSession: () => Promise<SessionResponse>;
export interface SessionUser {
    userId: number;
    username: string;
    role: 'OWNER' | 'MANAGER' | 'EMPLOYEE';
    businessId: number | null;
    shopId: number | null;
}
export interface SessionResponse {
    authenticated: boolean;
    user: SessionUser | null;
    csrfToken?: string;
}
export interface LoginRequest {
    username: string;
    password: string;
}
//# sourceMappingURL=api.d.ts.map