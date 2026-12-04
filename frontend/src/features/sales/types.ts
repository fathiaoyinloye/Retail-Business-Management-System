// TypeScript types aligned with backend DTOs for sales module
// TODO: Update when backend DTOs are defined

export interface SaleDto {
  saleId: number
  shopId: number
  totalPrice: number
  createdAt: string
}

export interface SaleItemDto {
  saleItemId: number
  productId: number
  variationId: number
  quantity: number
  unitPrice: number
}