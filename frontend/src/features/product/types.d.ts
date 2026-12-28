export interface ProductDto {
    productId: number;
    businessId: number;
    name: string;
    createdAt: string;
}
export interface ProductVariationDto {
    variationId: number;
    productId: number;
    businessId: number;
    dimensionType: string;
    dimensionValue: string;
    createdAt: string;
}
export interface ShopVariationPricingDto {
    shopVariationPricingId: number;
    shopId: number;
    productId: number;
    variationId: number;
    costPrice: number;
    minSellingPrice: number;
}
//# sourceMappingURL=types.d.ts.map