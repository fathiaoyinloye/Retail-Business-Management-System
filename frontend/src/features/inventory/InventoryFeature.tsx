import React, { useState, useEffect } from 'react'
import { fetchCurrentStock, recordOpeningStock } from '@/features/inventory/api'
import { CurrentStockDto, StockMovementDto } from '@/features/inventory/types'

export const InventoryFeature = () => {
  const [shopId, setShopId] = useState<number | null>(null)
  const [productId, setProductId] = useState<number | null>(null)
  const [variationId, setVariationId] = useState<number | null>(null)
  const [quantity, setQuantity] = useState<number>(0)
  const [userId, setUserId] = useState<number>(1) // Default user, would come from auth
  const [currentStock, setCurrentStock] = useState<CurrentStockDto | null>(null)
  const [stockMovements, setStockMovements] = useState<StockMovementDto[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [products, setProducts] = useState<any[]>([])

  // Fetch current stock when shop changes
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

  // Fetch products when shop changes
  useEffect(() => {
    if (shopId !== null) {
      fetchCurrentStock(shopId, 0).then(
        data => {
          // In a full implementation, would fetch products from a dedicated endpoint
          // For now, use a minimal set based on what's available
          const productData = Array.isArray(data) ? data : [data].filter(d => d !== null)
          setProducts(productData.map((p: any) => ({ productId: p.productId, name: p.productId })))
          setLoading(false)
        }
      ).catch(err => {
        setError('Failed to fetch products')
        setLoading(false)
      })
    } else {
      setProducts([])
    }
  }, [shopId])

  const handleOpenStockSubmit = () => {
    if (!shopId || !productId || quantity <= 0) {
      setError('Please fill in all required fields: shop, product, and valid quantity')
      return
    }

    setLoading(true)
    setError(null)
    setSuccess(null)

    recordOpeningStock(shopId, productId, quantity, userId, variationId ?? undefined).then(
      data => {
        setSuccess('Opening stock recorded successfully!')
        setQuantity(0)
        setLoading(false)
        // Refresh current stock
        fetchCurrentStock(shopId, productId).then(
          data => setCurrentStock(data instanceof Array ? data[0] : data)
        )
      }
    ).catch(err => {
      setError('Failed to record opening stock: ' + (err.message || err))
      setLoading(false)
    })
  }

  const handleViewMovements = () => {
    if (!shopId) return
    setLoading(true)
    fetchCurrentStock(shopId, 0).then(
      data => {
        // In a full implementation, would fetch stock movements separately
        setStockMovements([])
        setLoading(false)
      }
    ).catch(err => {
      setError('Failed to fetch stock movements')
      setLoading(false)
    })
  }

  return (
    <div className="inventory-feature">
      <h2>Inventory Management</h2>

      {/* Shop Selection */}
      <div className="form-group">
        <label>Shop:</label>
        <select
          onChange={(e) => {
            const newShopId = parseInt(e.target.value, 10)
            setShopId(newShopId)
            setProductId(null)
            setVariationId(null)
            setQuantity(0)
            setCurrentStock(null)
            setStockMovements([])
          }}
        >
          <option value="">-- Select Shop --</option>
          <option value="1">Shop 1</option>
          <option value="2">Shop 2</option>
          <option value="3">Shop 3</option>
        </select>
      </div>

      {/* Product Selection */}
      <div className="form-group">
        <label>Product:</label>
        <select
          onChange={(e) => {
            const newProductId = parseInt(e.target.value, 10)
            setProductId(newProductId)
            setVariationId(null)
            setQuantity(0)
          }}
        >
          <option value="">-- Select Product --</option>
          {products.map((p: any) => (
            <option key={p.productId} value={p.productId}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Variation Selection */}
      {productId !== null ? (
        <div className="form-group">
          <label>Variation:</label>
          <select
            onChange={(e) => {
              const newVariationId = parseInt(e.target.value, 10)
              setVariationId(newVariationId === 0 ? null : newVariationId)
              setQuantity(0)
            }}
          >
            <option value="">-- Select Variation --</option>
            <option value="1">Variation 1</option>
            <option value="2">Variation 2</option>
            <option value="">No Variation</option>
          </select>
        </div>
      ) : (
        <div className="form-group">
          <label>Variation:</label>
          <select>
            <option value="">-- No Product Selected --</option>
          </select>
        </div>
      )}

      {/* Opening Stock Form */}
      <div className="form-group">
        <label>Initial Quantity:</label>
        <input
          type="number"
          value={quantity}
          onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 0)}
          min="0"
          disabled={loading}
        />
      </div>

      <button
        onClick={handleOpenStockSubmit}
        disabled={loading || !shopId || !productId}
        className="btn-primary"
      >
        {loading ? 'Recording...' : 'Record Opening Stock'}
      </button>

      {/* Error Feedback */}
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* Success Feedback */}
      {success && (
        <div className="success-message">
          {success}
        </div>
      )}

      {/* Current Stock Display */}
      {currentStock && (
        <div className="stock-balance">
          <h3>Current Stock Balance</h3>
          <p>Product: {currentStock.productId}</p>
          <p>Quantity: {currentStock.quantity}</p>
          <p>Last Updated: {currentStock.lastUpdated ? new Date(currentStock.lastUpdated).toLocaleString() : 'N/A'}</p>
        </div>
      )}

      {/* Stock Movement Ledger */}
      <div className="stock-ledger">
        <h3>Stock Movement Ledger</h3>
        {loading ? (
          <p>Loading movements...</p>
        ) : stockMovements.length === 0 ? (
          <p>No stock movements recorded.</p>
        ) : (
          <ul>
            {stockMovements.map((sm: StockMovementDto, idx: number) => (
              <li key={idx}>
                {sm.reason}: delta={sm.deltaQuantity}, user={sm.userId}, at={sm.createdAt}
              </li>
            ))}
          </ul>
        )}
      </div>

      <button onClick={handleViewMovements} disabled={loading} className="btn-secondary">
        View Stock Movements
      </button>
    </div>
  )
}