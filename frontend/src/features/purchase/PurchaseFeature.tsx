import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { fetchPurchases, createPurchase } from '@/features/purchase/api'

export const PurchaseFeature = () => {
  const navigate = useNavigate()
  const { user, isAuthenticated, role } = useAuth()
  const [form, setForm] = useState<{
    supplier: string
    items: Array<{
      productId: number
      variationId: number
      quantity: number
      unitCost: number
    }>
  }>({
    supplier: '',
    items: []
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [purchases, setPurchases] = useState<Array<{
    purchaseId: number
    supplierName: string
    totalCost: number
    createdAt: string
    itemsCount: number
  }>>([])
  const canViewCost = role === 'OWNER'

  // Load purchases when component mounts
  useEffect(() => {
    fetchPurchases().then(
      data => setPurchases(data),
      err => setError('Failed to load purchases')
    )
  }, [role])

  const handleAddItem = () => {
    if (form.items.length >= 10) {
      setError('Maximum 10 items per purchase')
      return
    }
    setForm(prev => ({
      ...prev,
      items: [...prev.items, { productId: 0, variationId: 0, quantity: 1, unitCost: canViewCost ? 0 : 0 }]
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
    field: 'productId' | 'variationId' | 'quantity' | 'unitCost'
  ) => {
    const target = e.target as HTMLInputElement
    let numValue: number
    if (field === 'quantity') {
      numValue = parseInt(target.value, 10)
    } else if (field === 'unitCost') {
      numValue = parseFloat(target.value)
    } else {
      numValue = parseInt(target.value, 10)
    }
    setForm(prev => {
      const newItems = [...prev.items]
      ;(newItems[index] as any)[field] = numValue
      return { ...prev, items: newItems }
    })
  }

  const handleSubmit = async () => {
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const result = await createPurchase({
        supplier: form.supplier,
        items: form.items
      })
      setSuccess(true)
      setForm({
        supplier: '',
        items: []
      })
      setPurchases(prev => [...prev, {
        purchaseId: Date.now(),
        supplierName: form.supplier,
        totalCost: form.items.reduce((sum, item) => sum + (item.unitCost || 0) * (item.quantity || 1), 0),
        createdAt: new Date().toISOString(),
        itemsCount: form.items.length
      }])
    } catch (err: any) {
      setError(err.message || 'Failed to record purchase')
    } finally {
      setLoading(false)
    }
  }

  // Determine if cost column should be shown
  const showCostColumn = canViewCost

  return (
    <div className="app">
      <main className="app-body">
        {/* Purchase Form Section */}
        <div className="mb-6">
          <h2 className="text-xl font-bold mb-4">Record Goods Received</h2>
          {showCostColumn ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-main-text mb-2">
                  Supplier Name
                  <span className="text-error">*</span>
                </label>
                <input
                  type="text"
                  value={form.supplier}
                  onChange={(e) => setForm(prev => ({ ...prev, supplier: e.target.value }))}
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
                      {showCostColumn && (
                        <th className="text-left p-3 text-xs font-medium text-muted-text">Unit Cost</th>
                      )}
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
                        {showCostColumn && (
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
                        )}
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
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-main-text mb-2">
                  Supplier Name
                  <span className="text-error">*</span>
                </label>
                <input
                  type="text"
                  value={form.supplier}
                  onChange={(e) => setForm(prev => ({ ...prev, supplier: e.target.value }))}
                  required
                  disabled={loading}
                  className="flex appearance-none rounded-md border-2 border-border w-full py-3 px-3 leading-tight focus:outline-none focus:ring-2 focus:ring-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>

              {/* Items Table - no cost column for non-owners */}
              <div>
                <h3 className="text-sm font-medium text-main-text mb-2">Purchase Items</h3>
                <table className="w-full border border-border rounded-md">
                  <thead>
                    <tr>
                      <th className="text-left p-3 text-xs font-medium text-muted-text">Product</th>
                      <th className="text-left p-3 text-xs font-medium text-muted-text">Variation</th>
                      <th className="text-left p-3 text-xs font-medium text-muted-text">Qty</th>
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
          )}

          {/* Purchase History Section */}
          <div className="mt-8">
            <h2 className="text-xl font-bold mb-4">Purchase History</h2>
            {purchases.length === 0 ? (
              <p className="text-muted-text">No purchases recorded yet.</p>
            ) : (
              <div>
                {purchases.map((purchase) => (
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
      </main>
    </div>
  )
}