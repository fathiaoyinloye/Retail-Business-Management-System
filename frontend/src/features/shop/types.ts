// TypeScript types aligned with backend DTOs for shop module
// TODO: Update when backend DTOs are defined

export interface ShopDto {
  shopId: number
  name: string
  businessId: number
  managerUserId: number | null
  createdAt: string
}

export interface ShopVariationPricingDto {
  shopVariationPricingId: number
  shopId: number
  productId: number
  variationId: number
  costPrice: number
  minSellingPrice: number
}