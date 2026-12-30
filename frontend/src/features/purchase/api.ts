// API client functions for purchase module endpoints
// TODO: Implement API calls when backend endpoints are available
// These functions are placeholders until the backend purchase endpoints are implemented

export interface PurchaseItem {
  productId: number
  variationId: number
  quantity: number
  unitCost: number
}

export interface PurchaseForm {
  supplier: string
  items: PurchaseItem[]
}

export interface PurchaseRecord {
  purchaseId: number
  supplierName: string
  totalCost: number
  createdAt: string
  itemsCount: number
}

export const fetchPurchases = async () => {
  // placeholder - would call /api/v1/purchases?shopId=X
  return []
}

export const createPurchase = async (form: { supplier: string; items: PurchaseItem[] }) => {
  // TODO: Implement backend call
  return { purchaseId: Date.now(), supplierName: form.supplier, totalCost: 0, createdAt: new Date().toISOString(), itemsCount: form.items.length }
}