import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'

interface PurchaseItemForm {
  productId: number
  variationId: number
  quantity: number
  unitCost: number
}

interface PurchaseForm {
  supplier: string
  items: PurchaseItemForm[]
}

interface PurchaseRecord {
  purchaseId: number
  supplierName: string
  totalCost: number
  createdAt: string
  itemsCount: number
}

interface PurchaseListItem {
  purchaseId: number
  supplierName: string
  totalCost: number
  createdAt: string
  itemsCount: number
}

export const PurchaseFeature = () => {
  const navigate = useNavigate()
  const [form, setForm] = useState<PurchaseForm>({
    supplier: '',
    items: []
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [purchases, setPurchases] = useState<PurchaseListItem[]>([])
  const purchaseListRef = useRef<HTMLUListElement>(null)

  // Load purchases when component mounts
  useEffect(() => {
    // purchases would be loaded from API - placeholder data for now
    setPurchases([])
  }, [])

  const handleAddItem = () => {
    if (form.items.length >= 10) {
      setError('Maximum 10 items per purchase')
      return
    }
    setForm(prev => ({
      ...prev,
      items: [...prev.items, { productId: 0, variationId: 0, quantity: 1, unitCost: 0 }]
    }))
  }

  const handleRemoveItem = (index: number) => {
    setForm(prev => {
      const newItems = prev.items.filter((_, i) => i !== index)
      return { ...prev, items: newItems.length > 0 ? newItems : [] }
    })
  }

  const handleInputChange = (
    e: React.ChangeEvent,
    index: number,
    field: keyof PurchaseItemForm
  ) => {
    const target = e.target as HTMLInputElement
    const numValue = field === 'quantity' ? parseInt(target.value, 10) : parseFloat(target.value)
    setForm(prev => {
      const newItems = [...prev.items]
      ;(newItems[index] as any)[field] = numValue
      return { ...prev, items: newItems }
    })
  }

  const handleSubmit = () => {
    setLoading(true)
    setError(null)

    // Build the item lists for the API
    const productIds = form.items.map(i => i.productId)
    const variationIds = form.items.map(i => i.variationId)
    const quantities = form.items.map(i => i.quantity)
    const unitCosts = form.items.map(i => i.unitCost)

    try {
      // Call the API to record the purchase
      // In a real implementation, this would call the backend
      // For now, simulate success
      setSuccess(true)
      setForm({
        supplier: '',
        items: []
      })
    } catch (err: any) {
      setError(err.message || 'Failed to record purchase')
    } finally {
      setLoading(false)
    }
  }

  // If no shop context, show instructions
  if (true) { // Placeholder - would check shop context in real implementation
    return (
      <div className="p-8 max-w-md mx-auto text-center">
        <h2 className="text-2xl font-bold mb-4">Goods Receiving</h2>
        <p className="text-muted-text mb-6">
          Select a shop to record goods received.
        </p>
        <p className="text-sm text-muted-text">
          Navigate to your shop using the sidebar menu.
        </p>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      {/* Purchase Form Section */}
      <div className="mb-6">
        <h2 className="text-xl font-bold mb-4">Record Goods Received</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-main-text mb-2">
              Supplier Name
              <span className="text-error">*</span>
            </label>
            <input
              type="text"
              value={form.supplier}
              onChange={(e) => setForm(prev => ({ ...prev, supplier: (e.target as HTMLInputElement).value }))}
              required
              disabled={loading}
              className="flex appearance-none rounded-md border-2 border-border w-full py-3 px-3 leading-tight focus:outline-none focus:ring-2 focus:ring-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>

          {/* Items Table */}
          <div>
            <h3 className="text-sm font-medium text-main-text mb-2">Purchase Items</h3>
            <table className="w-full border border-border rounded-md">
              <thead>
                <tr>
                  <th className="text-left p-3 text-xs font-medium text-muted-text">Product</th>
                  <th className="text-left p-3 text-xs font-medium text-muted-text">Variation</th>
                  <th className="text-left p-3 text-xs font-medium text-muted-text">Qty</th>
                  <th className="text-left p-3 text-xs font-medium text-muted-text">Unit Cost</th>
                  <th className="text-left p-3 text-xs font-medium text-muted-text"></th>
                </tr>
              </thead>
              <tbody>
                {form.items.map((item, index) => (
                  <tr key={index} className="border-b transition-colors">
                    <td className="p-3">
                      <select
                        onChange={(e) => handleInputChange(e, index, 'productId')}
                        disabled={loading}
                        className="flex rounded-md border-2 border-border w-full py-2 px-3 focus:outline-none focus:ring-2 focus:ring-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                        <option disabled>Select product</option>
                      </select>
                    </td>
                    <td className="p-3">
                      <select
                        onChange={(e) => handleInputChange(e, index, 'variationId')}
                        disabled={true}
                        className="flex rounded-md border-2 border-border w-full py-2 px-3 focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed">
                        <option disabled>Select variation</option>
                      </select>
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        value={form.items[index]?.quantity || 1}
                        onChange={(e) => handleInputChange(e, index, 'quantity')}
                        min="1"
                        disabled={loading}
                        className="flex rounded-md border-2 border-border w-full py-2 px-3 leading-tight focus:outline-none focus:ring-2 focus:ring-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        step="0.01"
                        value={form.items[index]?.unitCost || 0}
                        onChange={(e) => handleInputChange(e, index, 'unitCost')}
                        disabled={loading}
                        className="flex rounded-md border-2 border-border w-full py-2 px-3 leading-tight focus:outline-none focus:ring-2 focus:ring-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </td>
                    <td className="p-3">
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(index)}
                        disabled={loading}
                        className="rounded-md py-1 px-2 text-sm text-error hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed">
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <button
              type="button"
              onClick={handleAddItem}
              disabled={loading}
              className="mt-3 inline-flex items-center rounded-md border-2 border-border px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary-100 disabled:opacity-50 disabled:cursor-not-allowed">
              Add Item
            </button>
          </div>
        </form>
      </div>

      {/* Purchase History Section */}
      <div className="mt-8">
        <h2 className="text-xl font-bold mb-4">Purchase History</h2>
        {purchases.length === 0 ? (
          <p className="text-muted-text">No purchases recorded yet.</p>
        ) : (
          // Simple list - would be a table in real implementation
          <div>
            {purchases.map((purchase: PurchaseListItem) => (
              <div key={purchase.purchaseId} className="mt-2 p-3 border rounded-md">
                <div>
                  <strong>Supplier:</strong> {purchase.supplierName}
                </div>
                <div>
                  <strong>Total:</strong> {purchase.totalCost.toString()}
                </div>
                <div>
                  <strong>Date:</strong> {purchase.createdAt}
                </div>
                <div>
                  <strong>Items:</strong> {purchase.itemsCount}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Status Messages */}
      {error && (
        <div className="mt-4 p-3 rounded-md bg-red-100 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}
      {success && (
        <div className="mt-4 p-3 rounded-md bg-green-100 border border-green-200 text-sm text-green-800">
          Purchase recorded successfully.
        </div>
      )}
    </div>
  )
}
