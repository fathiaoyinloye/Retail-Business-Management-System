// TypeScript types aligned with backend DTOs for business and shop modules
// TODO: Update when backend DTOs are defined

export interface BusinessDto {
  businessId: number
  name: string
  ownerId: number | null
  createdAt: string
}

export interface ShopDto {
  shopId: number
  name: string
  businessId: number
  timezone: string | null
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