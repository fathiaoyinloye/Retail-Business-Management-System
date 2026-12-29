// TypeScript types aligned with backend DTOs for inventory module

export interface CurrentStockDto {
  stockId: number
  shopId: number
  productId: number
  variationId: number | null
  quantity: number
  lastUpdated: string
}

export interface StockMovementDto {
  movementId: number
  shopId: number
  productId: number
  variationId: number | null
  deltaQuantity: number
  reason: string
  userId: number
  createdAt: string
}

export interface OpeningStockRequest {
  shopId: number
  productId: number
  quantity: number
  userId: number
  variationId?: number
}

export interface StockMovementRequest {
  shopId: number
  productId: number
  variationId?: number
  deltaQuantity: number
  reason: string // 'PURCHASE' | 'SALE' | 'OPENING_INVENTORY' | 'ADJUSTMENT' | 'REVERSAL'
  userId: number
}