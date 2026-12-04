// TypeScript types aligned with backend DTOs for inventory module
// TODO: Update when backend DTOs are defined

export interface CurrentStockDto {
  stockId: number
  shopId: number
  productId: number
  variationId: number | null
  quantity: number
  lastUpdated: string
}