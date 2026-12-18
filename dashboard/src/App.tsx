import React from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'
import { AdminProvider, useAdmin } from './context/AdminContext'
import { AdminLayout } from './components/layout/AdminLayout'
import { LoginPage } from './pages/LoginPage'
import { OverviewPage } from './pages/OverviewPage'
import { OrdersPage } from './pages/OrdersPage'
import { ProductsPage } from './pages/ProductsPage'
import { CategoriesPage } from './pages/CategoriesPage'
import { StorefrontCmsPage } from './pages/StorefrontCmsPage'
import { CouponsPage } from './pages/CouponsPage'
import { ReviewsQnaPage } from './pages/ReviewsQnaPage'
import { ContentPage } from './pages/ContentPage'
import { CustomersPage } from './pages/CustomersPage'
import { SettingsPage } from './pages/SettingsPage'
import { AdminsPage } from './pages/AdminsPage'

const RequireAuth: React.FC = () => {
  const { currentAdmin } = useAdmin()
  const location = useLocation()

  if (!currentAdmin) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <AdminLayout />
}

export function App() {
  return (
    <AdminProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<RequireAuth />}>
            <Route path="/" element={<OverviewPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/storefront-cms" element={<StorefrontCmsPage />} />
            <Route path="/coupons" element={<CouponsPage />} />
            <Route path="/reviews" element={<ReviewsQnaPage />} />
            <Route path="/content" element={<ContentPage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/admins" element={<AdminsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AdminProvider>
  )
}

export default App
