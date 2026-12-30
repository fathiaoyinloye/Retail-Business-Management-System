export interface BusinessDto {
    businessId: number;
    name: string;
    ownerId: number | null;
    createdAt: string;
}
export interface ShopDto {
    shopId: number;
    name: string;
    businessId: number;
    timezone: string | null;
    createdAt: string;
}
export declare const fetchBusinesses: () => Promise<BusinessDto[]>;
export declare const createBusiness: (name: string) => Promise<BusinessDto>;
export declare const fetchBusiness: (businessId: number) => Promise<BusinessDto>;
export declare const fetchShopsByBusiness: (businessId: number) => Promise<ShopDto[]>;
//# sourceMappingURL=api.d.ts.map