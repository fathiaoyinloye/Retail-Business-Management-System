import React, { useEffect, useState } from 'react'
import { useNavigate, useParams, Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { fetchProducts, fetchProductVariations, createProductVariation, createProduct } from '@/features/product/api'
import { ProductDto, ProductVariationDto, ShopVariationPricingDto } from '@/features/product/types'

export const ProductFeature = () => {
  const navigate = useNavigate()
  const { productId } = useParams()
  const { user, isAuthenticated, role } = useAuth()
  const [products, setProducts] = useState<ProductDto[]>([])
  const [variations, setVariations] = useState<ProductVariationDto[]>([])
  const [newProductName, setNewProductName] = useState('')
  const [newVariationDimType, setNewVariationDimType] = useState('')
  const [newVariationDimValue, setNewVariationDimValue] = useState('')
  const canViewCost = role === 'OWNER'

  // Load products on mount
  useEffect(() => {
    fetchProducts().then(
      data => setProducts(data),
      err => console.error('Failed to load products', err)
    )
  }, [role])

  // Load variations for a business if productId is specified
  useEffect(() => {
    if (productId) {
      fetchProductVariations(Number(productId)).then(
        data => setVariations(data),
        err => console.error('Failed to load variations', err)
      )
    }
  }, [productId, role])

  const handleCreateProduct = async () => {
    if (!newProductName.trim()) return
    try {
      const product = await createProduct(newProductName.trim(), 1)
      setProducts(prev => [...prev, product])
      setNewProductName('')
    } catch (err) {
      console.error('Failed to create product', err)
    }
  }

  const handleCreateVariation = async () => {
    if (!newVariationDimType || !newVariationDimValue) return
    try {
      const variation = await createProductVariation(
        1,
        Number(productId),
        newVariationDimType,
        newVariationDimValue
      )
      setVariations(prev => [...prev, variation])
      setNewVariationDimType('')
      setNewVariationDimValue('')
    } catch (err) {
      console.error('Failed to create variation', err)
    }
  }

  if (!isAuthenticated) {
    return <Navigate to="/identity" replace />
  }

  // Compute product details
  const product = products.find(p => p.productId === Number(productId))

  return (
    <div className="app">
      <main className="app-body">
        {/* Product List Section */}
        <section className="section">
          <h2 className="page-title">Product Catalogue</h2>
          <button
            className="btn btn-primary mb-3"
            onClick={() => navigate('/product/new', { replace: false })}
          >
            Create Product
          </button>
          <div>
            {products.map((p) => (
              <div
                key={p.productId}
                className="banner"
                onClick={() => navigate(`/product/${p.productId}`, { replace: false })}
              >
                <span>{p.name}</span>
                {role === 'OWNER' && (
                  <span className="muted">(Owner)</span>
                )}
              </div>
            ))}
            {products.length === 0 && (
              <p className="muted">No products found.</p>
            )}
          </div>
        </section>

        {/* Product Detail Section */}
        {productId && (
          <section className="section">
            <h2 className="page-title">Product Detail</h2>

            {product ? (
              <div className="row stack-3">
                {/* Product info */}
                <div>
                  <h3>{product.name}</h3>
                  <p className="muted">Product ID: {product.productId}</p>
                  {role === 'OWNER' && (
                    <p className="muted">Owner-only information displayed here</p>
                  )}
                </div>

                {/* Variations */}
                <div>
                  <h3>Variations</h3>
                  <p>{variations.length} variations</p>
                  {canViewCost && (
                    <p className="muted">Cost pricing: available to owners</p>
                  )}
                  {!canViewCost && (
                    <p className="muted">Cost pricing restricted to Business Owners</p>
                  )}
                </div>

                {/* Pricing */}
                <div>
                  <h3>Pricing</h3>
                  {canViewCost ? (
                    <>
                      <p>Cost Price: —</p>
                      <p>Min Selling Price: —</p>
                    </>
                  ) : (
                    <p>Cost-based pricing details restricted to Business Owners</p>
                  )}
                  <p>Minimum selling price enforcement active</p>
                </div>
              </div>
            ) : (
              <p>Product not found</p>
            )}

            {/* Variation Management (Owner only) - using ternary */}
            {product && role === 'OWNER' ? (
              <div className="row stack-3">
                <div>
                  <h3>Add Variation</h3>
                  <div className="form-group">
                    <label className="label">Dimension Type</label>
                    <input
                      type="text"
                      value={newVariationDimType}
                      onChange={(e) => setNewVariationDimType(e.target.value)}
                      placeholder="e.g., Color, Size"
                      className="input"
                    />
                  </div>
                  <div className="form-group">
                    <label className="label">Dimension Value</label>
                    <input
                      type="text"
                      value={newVariationDimValue}
                      onChange={(e) => setNewVariationDimValue(e.target.value)}
                      placeholder="e.g., Red, Large"
                      className="input"
                    />
                  </div>
                  <button className="btn btn-secondary" onClick={handleCreateVariation}>
                    Add Variation
                  </button>
                </div>
                <div>
                  <h3>Shop Variation Pricing</h3>
                  {canViewCost ? (
                    <>
                      <p>Cost Price: —</p>
                      <p>Min Selling Price: —</p>
                      <p>Pricing assignment restricted to Business Owners</p>
                    </>
                  ) : (
                    <p>Cost-based pricing restricted to Business Owners</p>
                  )}
                </div>
              </div>
            ) : null}
          </section>
        )}
      </main>
    </div>
  )
}