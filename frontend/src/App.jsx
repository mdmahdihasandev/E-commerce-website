import React, { Suspense, lazy, useEffect } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router'
import { useDispatch } from 'react-redux'
import { fetchCatalogMetadata, fetchProducts } from './slices/productSlice'
import { isSupabaseCatalogConfigured } from './services/supabaseProducts'
import { fetchStorefrontContent, isStorefrontSupabaseConfigured } from './services/supabaseStorefront'
import { setStorefrontContent } from './slices/storeDataSlice'
import Home from './pages/Home'
import MainlayOut from './components/MainlayOut'
import { ProtectedRoute, GuestOnlyRoute } from './components/ProtectedRoute'
import ScrollToTop from './components/ScrollToTop'

// Lazy-loaded Storefront & Auth Pages for fast initial Vercel load
const Registration = lazy(() => import('./pages/Registration'))
const Login = lazy(() => import('./pages/Login'))
const Forgot = lazy(() => import('./pages/Forgot'))
const Reset = lazy(() => import('./pages/Reset'))
const Faq = lazy(() => import('./pages/Faq'))
const Error = lazy(() => import('./pages/Error'))
const Category = lazy(() => import('./pages/Category'))
const Shop = lazy(() => import('./pages/Shop'))
const Details = lazy(() => import('./pages/Details'))
const Cart = lazy(() => import('./pages/Cart'))
const Checkout = lazy(() => import('./pages/Checkout'))
const Wishlist = lazy(() => import('./pages/Wishlist'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'))
const Terms = lazy(() => import('./pages/Terms'))
const ReturnRefund = lazy(() => import('./pages/ReturnRefund'))
const BlogList = lazy(() => import('./pages/BlogList'))
const SingleBlog = lazy(() => import('./pages/SingleBlog'))
const Otp = lazy(() => import('./pages/Otp'))

// Lazy-loaded Customer Dashboard (/account)
const CustomerLayout = lazy(() => import('./pages/account/CustomerLayout'))
const CustomerOverview = lazy(() => import('./pages/account/CustomerOverview'))
const CustomerProfile = lazy(() => import('./pages/account/CustomerProfile'))
const CustomerOrders = lazy(() => import('./pages/account/CustomerOrders'))
const CustomerOrderDetails = lazy(() => import('./pages/account/CustomerOrderDetails'))
const CustomerTracking = lazy(() => import('./pages/account/CustomerTracking'))
const CustomerWishlist = lazy(() => import('./pages/account/CustomerWishlist'))
const CustomerCart = lazy(() => import('./pages/account/CustomerCart'))
const CustomerAddresses = lazy(() => import('./pages/account/CustomerAddresses'))
const CustomerPayments = lazy(() => import('./pages/account/CustomerPayments'))
const CustomerPassword = lazy(() => import('./pages/account/CustomerPassword'))

const PageFallback = () => (
  <div className="min-h-[40vh] flex items-center justify-center">
    <div className="w-8 h-8 rounded-full border-3 border-primary border-t-transparent animate-spin" />
  </div>
)

const App = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''))
    const query = new URLSearchParams(window.location.search)
    const isRecovery = hash.get('type') === 'recovery' || query.get('type') === 'recovery' || Boolean(query.get('token_hash'))
    if (isRecovery && window.location.pathname !== '/reset-password') {
      navigate(`/reset-password${window.location.search}${window.location.hash}`, { replace: true })
    }
  }, [navigate])

  useEffect(() => {
    dispatch(fetchProducts())
    dispatch(fetchCatalogMetadata())
    let contentLoading = false
    const syncContent = () => {
      if (!isStorefrontSupabaseConfigured || contentLoading || document.visibilityState === 'hidden') return
      contentLoading = true
      fetchStorefrontContent()
        .then((content) => dispatch(setStorefrontContent(content)))
        .catch((error) => console.error('Could not load storefront content:', error))
        .finally(() => { contentLoading = false })
    }
    syncContent()
    if (!isSupabaseCatalogConfigured) return undefined
    const refreshTimer = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return
      dispatch(fetchProducts())
      dispatch(fetchCatalogMetadata())
      syncContent()
    }, 5000)
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        dispatch(fetchProducts())
        dispatch(fetchCatalogMetadata())
        syncContent()
      }
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearInterval(refreshTimer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [dispatch])

  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route element={<MainlayOut />}>
            <Route path="/" element={<Home />} />
            <Route
              path="/registration"
              element={
                <GuestOnlyRoute>
                  <Registration />
                </GuestOnlyRoute>
              }
            />
            <Route path="/register" element={<Navigate to="/registration" replace />} />
            <Route
              path="/login"
              element={
                <GuestOnlyRoute>
                  <Login />
                </GuestOnlyRoute>
              }
            />
            <Route path="/forgot-password" element={<Forgot />} />
            <Route path="/reset-password" element={<Reset />} />
            <Route path="/otp" element={<Otp />} />
            <Route path="/faq" element={<Faq />} />
            <Route path="/error" element={<Error />} />
            <Route path="/category" element={<Category />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:id" element={<Details />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/return-refund" element={<ReturnRefund />} />
            <Route path="/blog" element={<BlogList />} />
            <Route path="/blog/:id" element={<SingleBlog />} />

            {/* Protected Customer Dashboard (/account) */}
            <Route
              path="/account"
              element={
                <ProtectedRoute>
                  <CustomerLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<CustomerOverview />} />
              <Route path="profile" element={<CustomerProfile />} />
              <Route path="orders" element={<CustomerOrders />} />
              <Route path="orders/:id" element={<CustomerOrderDetails />} />
              <Route path="tracking" element={<CustomerTracking />} />
              <Route path="wishlist" element={<CustomerWishlist />} />
              <Route path="cart" element={<CustomerCart />} />
              <Route path="addresses" element={<CustomerAddresses />} />
              <Route path="payments" element={<CustomerPayments />} />
              <Route path="password" element={<CustomerPassword />} />
            </Route>

            {/* Legacy /dashboard redirects */}
            <Route path="/dashboard" element={<Navigate to="/account" replace />} />
            <Route path="/dashboard/orders" element={<Navigate to="/account/orders" replace />} />
            <Route path="/dashboard/settings" element={<Navigate to="/account/profile" replace />} />
            <Route path="/dashboard/*" element={<Navigate to="/account" replace />} />

            <Route path="*" element={<Navigate to="/error" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  )
}

export default App
