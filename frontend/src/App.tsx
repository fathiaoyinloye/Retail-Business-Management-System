import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { MainLayout } from './layouts/MainLayout'
import { ShopFeature } from './features/shop/ShopFeature'
import { ProductFeature } from './features/product/ProductFeature'
import { BusinessFeature } from './features/business/BusinessFeature'
import { IdentityFeature } from './features/identity/IdentityFeature'
import { PurchaseFeature } from './features/purchase/PurchaseFeature'

export function App() {
  return (
    <Router>
      <MainLayout>
        <Routes>
          <Route path="shop" element={<ShopFeature />} />
          <Route path="product" element={<ProductFeature />} />
          <Route path="business" element={<BusinessFeature />} />
          <Route path="identity" element={<IdentityFeature />} />
          <Route path="purchase" element={<PurchaseFeature />} />
        </Routes>
      </MainLayout>
    </Router>
  )
}