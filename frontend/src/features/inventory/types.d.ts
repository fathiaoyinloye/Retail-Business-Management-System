export interface CurrentStockDto {
    stockId: number;
    shopId: number;
    productId: number;
    variationId: number | null;
    quantity: number;
    lastUpdated: string;
}
export interface StockMovementDto {
    movementId: number;
    shopId: number;
    productId: number;
    variationId: number | null;
    deltaQuantity: number;
    reason: string;
    userId: number;
    createdAt: string;
}
export interface OpeningStockRequest {
    shopId: number;
    productId: number;
    quantity: number;
    userId: number;
    variationId?: number;
}
export interface StockMovementRequest {
    shopId: number;
    productId: number;
    variationId?: number;
    deltaQuantity: number;
    reason: string;
    userId: number;
}
//# sourceMappingURL=types.d.ts.map