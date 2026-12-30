import { UserDto, CreateUserRequest, AttendantProfileDto, CreateAttendantProfileRequest } from './types';
import { ShopDto } from '../shop/types';
export declare const fetchUsers: (businessId: number) => Promise<UserDto[]>;
export declare const createUser: (request: CreateUserRequest) => Promise<UserDto>;
export declare const assignManager: (shopId: number, userId: number) => Promise<ShopDto>;
export declare const removeManager: (shopId: number, userId: number) => Promise<ShopDto>;
export declare const fetchAttendantProfiles: (shopId: number) => Promise<AttendantProfileDto[]>;
export declare const createAttendantProfile: (request: CreateAttendantProfileRequest) => Promise<AttendantProfileDto>;
//# sourceMappingURL=api.d.ts.map