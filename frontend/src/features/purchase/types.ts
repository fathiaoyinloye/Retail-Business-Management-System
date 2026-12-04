// TypeScript types aligned with backend DTOs for purchase module
// TODO: Update when backend DTOs are defined

export interface PurchaseDto {
  purchaseId: number
  shopId: number
  supplierName: string
  totalCost: number
  createdAt: string
}

export interface PurchaseItemDto {
  purchaseItemId: number
  productId: number
  variationId: number
  quantity: number
  unitCost: number
}