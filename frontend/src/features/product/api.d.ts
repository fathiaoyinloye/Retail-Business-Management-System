export declare const fetchProducts: () => Promise<any>;
export declare const createProduct: (name: string, businessId: number) => Promise<any>;
export declare const fetchProductVariations: (businessId: number) => Promise<any>;
export declare const createProductVariation: (businessId: number, productId: number, dimensionType: string, dimensionValue: string) => Promise<any>;
export declare const fetchShopVariationPricing: (shopId: number, productId: number, variationId: number) => Promise<any>;
export declare const assignShopVariationPricing: (shopId: number, businessId: number, productId: number, variationId: number, costPrice: number, minSellingPrice: number) => Promise<any>;
//# sourceMappingURL=api.d.ts.map