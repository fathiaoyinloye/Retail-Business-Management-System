export interface PurchaseDto {
    purchaseId: number;
    shopId: number;
    supplierName: string;
    totalCost: number;
    createdAt: string;
}
export interface PurchaseItemDto {
    purchaseItemId: number;
    productId: number;
    variationId: number;
    quantity: number;
    unitCost: number;
}
//# sourceMappingURL=types.d.ts.map