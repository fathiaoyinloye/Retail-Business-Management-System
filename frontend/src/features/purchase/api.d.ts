export interface PurchaseItem {
    productId: number;
    variationId: number;
    quantity: number;
    unitCost: number;
}
export interface PurchaseForm {
    supplier: string;
    items: PurchaseItem[];
}
export interface PurchaseRecord {
    purchaseId: number;
    supplierName: string;
    totalCost: number;
    createdAt: string;
    itemsCount: number;
}
export declare const fetchPurchases: () => Promise<never[]>;
export declare const createPurchase: (form: {
    supplier: string;
    items: PurchaseItem[];
}) => Promise<{
    purchaseId: number;
    supplierName: string;
    totalCost: number;
    createdAt: string;
    itemsCount: number;
}>;
//# sourceMappingURL=api.d.ts.map