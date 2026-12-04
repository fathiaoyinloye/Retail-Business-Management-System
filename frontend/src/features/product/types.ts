// TypeScript types aligned with backend DTOs for product module
// TODO: Update when backend DTOs are defined

export interface ProductDto {
  productId: number
  businessId: number
  name: string
  createdAt: string
}

export interface ProductVariationDto {
  variationId: number
  productId: number
  dimensionType: string
  dimensionValue: string
}