export declare const fetchCurrentStock: (shopId: number, productId: number, variationId?: number) => Promise<any>;
export declare const fetchStockMovements: (shopId: number, variationId?: number) => Promise<any>;
export declare const recordOpeningStock: (shopId: number, productId: number, quantity: number, userId: number, variationId?: number) => Promise<any>;
export declare const recordStockMovement: (movement: {
    shopId: number;
    productId: number;
    variationId?: number;
    deltaQuantity: number;
    reason: string;
    userId: number;
}) => Promise<any>;
//# sourceMappingURL=api.d.ts.map