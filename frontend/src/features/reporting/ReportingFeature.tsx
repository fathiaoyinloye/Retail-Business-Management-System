import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { fetchCurrentStock, fetchStockMovements } from '@/features/inventory/api'

export const ReportingFeature = () => {
  const navigate = useNavigate()
  const { user, isAuthenticated, role } = useAuth()
  const [currentStock, setCurrentStock] = useState<any>(null)
  const [stockMovements, setStockMovements] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [shopId, setShopId] = useState<number | null>(null)

  // Load current stock when shop changes
  useEffect(() => {
    if (shopId !== null) {
      setLoading(true)
      setError(null)
      fetchCurrentStock(shopId, 0).then(
        data => {
          setCurrentStock(data instanceof Array ? data[0] : data)
          setLoading(false)
        }
      ).catch(err => {
        setError('Failed to fetch current stock')
        setLoading(false)
      })
    }
  }, [shopId])

  // Load stock movements
  useEffect(() => {
    if (shopId !== null) {
      setLoading(true)
      fetchStockMovements(shopId, 0).then(
        data => {
          setStockMovements(data instanceof Array ? data : [])
          setLoading(false)
        }
      ).catch(err => {
        setError('Failed to fetch stock movements')
        setLoading(false)
      })
    }
  }, [shopId])

  return (
    <div className="app">
      <main className="app-body">
        {/* Reports Section */}
        <div className="mb-6">
          <h2 className="text-xl font-bold mb-4">Inventory Reports</h2>

          {/* Shop Selection */}
          {isAuthenticated ? (
            <div className="mb-4">
              <label className="block text-sm font-medium text-main-text mb-2">
                Shop:
              </label>
              <select
                onChange={(e) => setShopId(parseInt(e.target.value, 10))}
                disabled={loading}
                className="flex rounded-md border-2 border-border w-full py-2 px-3 focus:outline-none focus:ring-2 focus:ring-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                <option value="">-- Select Shop --</option>
                <option value="1">Shop 1</option>
                <option value="2">Shop 2</option>
              </select>
            </div>
          ) : (
            <p className="text-muted-text">Please sign in to view reports</p>
          )}

          {/* Current Stock */}
          <div>
            <h3>Current Stock</h3>
            {loading ? (
              <p>Loading current stock...</p>
            ) : currentStock ? (
              <div className="p-3 rounded-md bg-blue-50 border border-blue-200">
                <p>Product: {currentStock.productId}</p>
                <p>Quantity: {currentStock.quantity}</p>
                <p>Last Updated: {currentStock.lastUpdated ? new Date(currentStock.lastUpdated).toLocaleString() : 'N/A'}</p>
              </div>
            ) : (
              <p className="text-muted-text">No stock data available.</p>
            )}
          </div>

          {/* Stock Movement Ledger */}
          <div>
            <h3>Stock Movement Ledger</h3>
            {loading ? (
              <p>Loading movements...</p>
            ) : stockMovements.length === 0 ? (
              <p>No stock movements recorded.</p>
            ) : (
              <ul>
                {stockMovements.map((sm: any, idx: number) => (
                  <li key={idx}>
                    <strong>Reason:</strong> {sm.reason}
                    <strong>Delta:</strong> {sm.deltaQuantity}
                    <strong>User:</strong> {sm.userId}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Status Messages */}
        {error && (
          <div className="mt-4 p-3 rounded-md bg-red-100 border border-red-200 text-sm text-red-800">
            {error}
          </div>
        )}
      </main>
    </div>
  )
}