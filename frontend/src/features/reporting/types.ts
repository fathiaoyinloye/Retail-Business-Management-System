// TypeScript types aligned with backend DTOs for reporting module
// TODO: Update when backend DTOs are defined

export interface SalesSummaryDto {
  totalSales: number
  totalRevenue: number
  periodStart: string
  periodEnd: string
}

export interface StockValuationDto {
  shopId: number
  totalValue: number
  productCount: number
}

export interface BusinessPerformanceDto {
  businessId: number
  totalRevenue: number
  totalProducts: number
  totalShops: number
}