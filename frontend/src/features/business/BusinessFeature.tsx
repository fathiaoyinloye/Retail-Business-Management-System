import React, { useEffect, useState } from 'react'
import { useNavigate, useParams, Navigate, Routes, Route } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { fetchBusinesses, fetchBusiness, fetchShopsByBusiness, createBusiness } from '@/features/business/api'
import { BusinessDto, ShopDto } from '@/features/business/types'

export const BusinessFeature = () => {
  // Sub-component definitions (function declarations for hoisting)
  const BusinessDashboard = () => {
    const { user, isAuthenticated, role } = useAuth()
    const { businessId } = useParams()

    if (!isAuthenticated || !businessId) {
      return <Navigate to="/business" replace />
    }

    return (
      <section className="section">
        <h2 className="page-title">Business Dashboard</h2>
        {role === 'OWNER' ? (
          <div className="row stack-3">
            <div>
              <h3>Businesses</h3>
              <button
                className="btn btn-secondary mb-3"
                onClick={() => navigate('/businesses', { replace: true })}
              >
                Manage Businesses
              </button>
              {businesses.map((b) => (
                <div
                  key={b.businessId}
                  className="banner"
                  onClick={() => handleSelectBusiness(b.businessId)}
                >
                  <span>{b.name}</span>
                </div>
              ))}
            </div>
            <div>
              <h3>Shops</h3>
              <button
                className="btn btn-secondary mb-3"
                onClick={() => navigate('/businesses/new', { replace: true })}>
                Create Business
              </button>
            </div>
          </div>
        ) : (
          <div>
            <h3>Business: {selectedBusiness?.name}</h3>
            <p className="muted">Shop management restricted to Business Owners.</p>
          </div>
        )}
      </section>
    )
  }

  const BusinessesList = () => {
    const { user, isAuthenticated, role } = useAuth()

    if (!isAuthenticated || role !== 'OWNER') {
      return <Navigate to="/business/dashboard" replace />
    }

    return (
      <section className="section">
        <h2 className="page-title">Businesses</h2>
        <button
          className="btn btn-primary mb-3"
          onClick={() => navigate('/businesses/new', { replace: true })}>
          Create Business
        </button>
        <div>
          {businesses.map((b) => (
            <div
              key={b.businessId}
              className="banner"
              onClick={() => handleSelectBusiness(b.businessId)}
            >
              <span>{b.name}</span>
            </div>
          ))}
          {businesses.length === 0 && (
            <p className="muted">No businesses found.</p>
          )}
        </div>
      </section>
    )
  }

  const ShopDetail = () => {
    const { user, isAuthenticated, role } = useAuth()
    const { shopId } = useParams()

    if (!isAuthenticated || !shopId) {
      return <Navigate to="/business" replace />
    }

    return (
      <section className="section">
        <h2 className="page-title">Shop Detail</h2>
        <div>
          <h3>Shop: {shopId}</h3>
          <p className="muted">Shop details are under development.</p>
        </div>
      </section>
    )
  }

  const BusinessForm = () => {
    const { user, isAuthenticated, role } = useAuth()

    if (!isAuthenticated || role !== 'OWNER') {
      return <Navigate to="/business/dashboard" replace />
    }

    return (
      <section className="section">
        <h2 className="page-title">Create Business</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleCreateBusiness()
          }}
        >
          <div className="form-group">
            <label className="label">Business Name <span className="required">*</span></label>
            <input
              type="text"
              value={newBusinessName}
              onChange={(e) => setNewBusinessName(e.target.value)}
              placeholder="Enter business name"
              required
              className="input"
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Create Business
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/business/dashboard', { replace: true })}>
            Cancel
          </button>
        </form>
      </section>
    )
  }

  const navigate = useNavigate()
  const { businessId } = useParams()
  const { user, isAuthenticated, role } = useAuth()
  const [businesses, setBusinesses] = useState<BusinessDto[]>([])
  const [shops, setShops] = useState<ShopDto[]>([])
  const [selectedBusiness, setSelectedBusiness] = useState<BusinessDto | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [newBusinessName, setNewBusinessName] = useState('')

  // Load businesses on mount
  useEffect(() => {
    setLoading(true)
    setError(null)
    if (role === 'OWNER') {
      fetchBusinesses().then(
        data => {
          setBusinesses(data)
          setLoading(false)
        },
        err => {
          setError('Failed to load businesses')
          setLoading(false)
        }
      )
    } else {
      // Manager/Employee - try to load their assigned business
      if (businessId) {
        const parsedId = Number(businessId)
        fetchBusiness(parsedId).then(
          data => {
            setSelectedBusiness(data)
            setShops([])
            fetchShopsByBusiness(parsedId).then(
              s => setShops(s),
              err => setError('Failed to load shops')
            )
            setLoading(false)
          },
          err => {
            setError('Failed to load business')
            setLoading(false)
          }
        )
      } else {
        setLoading(false)
      }
    }
  }, [role, Number(businessId)])

  const handleCreateBusiness = async () => {
    if (!newBusinessName.trim()) return
    setLoading(true)
    setError(null)
    try {
      const business = await createBusiness(newBusinessName.trim())
      setBusinesses(prev => [...prev, business])
      setNewBusinessName('')
      setSelectedBusiness(business)
      setShops([])
    } catch (err) {
      setError('Failed to create business')
    } finally {
      setLoading(false)
    }
  }

  const handleSelectBusiness = (bid: number) => {
    setSelectedBusiness(businesses.find(b => b.businessId === bid) || null)
    setShops([])
    if (selectedBusiness) {
      fetchShopsByBusiness(selectedBusiness.businessId).then(
        s => setShops(s),
        err => setError('Failed to load shops')
      )
    }
  }

  if (!isAuthenticated) {
    return <Navigate to="/identity" replace />
  }

  return (
    <div className="app">
      <main className="app-body">
        <Routes>
          <Route path="/" element={<Navigate to="/business/dashboard" replace />} />
          <Route path="dashboard" element={<BusinessDashboard />} />
          <Route path="businesses" element={<BusinessesList />} />
          <Route path="businesses/new" element={<BusinessForm />} />
          <Route path="shop/:shopId" element={<ShopDetail />} />
          <Route path="*" element={<Navigate to="/business/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  )
}