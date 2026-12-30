import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { MainLayout } from './layouts/MainLayout'
import { ShopFeature } from './features/shop/ShopFeature'
import { ProductFeature } from './features/product/ProductFeature'
import { BusinessFeature } from './features/business/BusinessFeature'
import { IdentityFeature } from './features/identity/IdentityFeature'
import { InventoryFeature } from './features/inventory/InventoryFeature'
import { PurchaseFeature } from './features/purchase/PurchaseFeature'
import { StaffFeature } from './features/staff/StaffFeature'
import { useAuth } from './hooks/useAuth'

/** Gate for every authenticated screen: waits for the session check, then
 *  either renders the app shell or bounces to the sign-in screen (401/expiry). */
const RequireAuth = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, loading } = useAuth()
  if (loading) {
    return (
      <div className="page">
        <div className="loading" role="status">Checking your session…</div>
      </div>
    )
  }
  if (!isAuthenticated) {
    return <Navigate to="/identity" replace />
  }
  return <>{children}</>
}

export function App() {
  return (
    <Router>
      <Routes>
        {/* Sign-in screen (public). When already authenticated it redirects inward. */}
        <Route path="/identity" element={<IdentityFeature />} />
        {/* Phases 1–6 workspace. Sales/Reports (Phase 7+) are deliberately unlinked. */}
        <Route
          path="/*"
          element={
            <RequireAuth>
              <MainLayout>
                <Routes>
                  <Route path="/" element={<Navigate to="/business" replace />} />
                  <Route path="business" element={<BusinessFeature />} />
                  <Route path="shop" element={<ShopFeature />} />
                  <Route path="product" element={<ProductFeature />} />
                  <Route path="inventory" element={<InventoryFeature />} />
                  <Route path="purchase" element={<PurchaseFeature />} />
                  <Route path="staff" element={<StaffFeature />} />
                  <Route path="*" element={<Navigate to="/business" replace />} />
                </Routes>
              </MainLayout>
            </RequireAuth>
          }
        />
      </Routes>
    </Router>
  )
}
