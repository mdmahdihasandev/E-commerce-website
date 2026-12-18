import React, { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { useDispatch, useSelector } from 'react-redux'
import Container from '../../components/layout/Container'
import { logout, selectUser } from '../../slices/authSlice'
import { selectCustomerOrders } from '../../slices/orderSlice'
import { selectWishlistCount } from '../../slices/wishlistSlice'
import { selectCartCount } from '../../slices/cartSlice'
import { useTranslation } from '../../hooks/useTranslation'
import { toast } from 'react-toastify'
import {
  FaThLarge,
  FaUserEdit,
  FaShoppingBag,
  FaShippingFast,
  FaHeart,
  FaShoppingCart,
  FaMapMarkerAlt,
  FaCreditCard,
  FaKey,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaArrowRight,
} from 'react-icons/fa'

const SidebarContent = ({ initials, navItems, user, t, onLogout, onLinkClick }) => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
    {/* Customer Card */}
    <div className="bg-primary text-white p-5">
      <div className="flex items-center gap-3.5">
        <div className="w-12 h-12 rounded-xl bg-accent text-primary font-pop font-extrabold text-lg flex items-center justify-center shrink-0 shadow">
          {initials}
        </div>
        <div className="min-w-0">
          <p className="font-pop font-bold text-sm text-white truncate">
            {user?.name || t('myAccount')}
          </p>
          <p className="font-pop text-xs text-white/70 truncate">{user?.email}</p>
          <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-white/15 text-accent text-[10px] font-semibold font-pop">
            {t('custAccountBadge')}
          </span>
        </div>
      </div>
    </div>

    {/* Navigation */}
    <nav className="p-3 space-y-1">
      {navItems.map(({ to, label, icon: Icon, end, badge }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onLinkClick}
          className={({ isActive }) =>
            `flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl font-pop text-sm transition-all duration-200 ${
              isActive
                ? 'bg-primary text-white font-semibold shadow-sm'
                : 'text-gray-700 hover:bg-gry hover:text-primary'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <span className="flex items-center gap-3 min-w-0">
                <Icon className={isActive ? 'text-accent shrink-0' : 'text-gray-400 shrink-0'} size={15} />
                <span className="truncate">{label}</span>
              </span>
              {badge > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                    isActive ? 'bg-accent text-primary' : 'bg-gry text-primary'
                  }`}
                >
                  {badge}
                </span>
              )}
            </>
          )}
        </NavLink>
      ))}

      <div className="pt-2 mt-2 border-t border-gray-100 space-y-1">
        <Link
          to="/shop"
          onClick={onLinkClick}
          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl font-pop text-sm text-primary font-medium hover:bg-accent/15 transition-colors"
        >
          <span>{t('continueShopping')}</span>
          <FaArrowRight size={12} />
        </Link>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-pop text-sm text-red-600 hover:bg-red-50 transition-colors font-medium"
        >
          <FaSignOutAlt size={15} />
          <span>{t('logout')}</span>
        </button>
      </div>
    </nav>
  </div>
)

const CustomerLayout = () => {
  const { t } = useTranslation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const user = useSelector(selectUser)
  const orders = useSelector(selectCustomerOrders)
  const wishlistCount = useSelector(selectWishlistCount)
  const cartCount = useSelector(selectCartCount)

  const navItems = [
    { to: '/account', label: t('custOverview'), icon: FaThLarge, end: true },
    { to: '/account/profile', label: t('custProfile'), icon: FaUserEdit },
    { to: '/account/orders', label: t('custOrders'), icon: FaShoppingBag, badge: orders.length },
    { to: '/account/tracking', label: t('custTracking'), icon: FaShippingFast },
    { to: '/account/wishlist', label: t('custWishlist'), icon: FaHeart, badge: wishlistCount },
    { to: '/account/cart', label: t('custCart'), icon: FaShoppingCart, badge: cartCount },
    { to: '/account/addresses', label: t('custAddresses'), icon: FaMapMarkerAlt },
    { to: '/account/payments', label: t('custPayments'), icon: FaCreditCard },
    { to: '/account/password', label: t('custPassword'), icon: FaKey },
  ]

  const handleLogout = () => {
    dispatch(logout())
    toast.info(t('loggedOutSuccess'))
    navigate('/login', { replace: true })
  }

  const initials = (user?.name || user?.email || 'U')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div className="bg-gry/60 min-h-[75vh] py-6 sm:py-10">
      <Container>
        {/* Mobile Sidebar Toggle Bar */}
        <div className="flex lg:hidden items-center justify-between bg-white rounded-xl border border-gray-100 px-4 py-3 mb-5 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-lg bg-primary text-accent font-pop font-bold text-sm flex items-center justify-center">
              {initials}
            </span>
            <div>
              <p className="font-pop font-bold text-sm text-gray-900">{user?.name || t('myAccount')}</p>
              <p className="font-pop text-xs text-gray-500">{t('custDashboard')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-primary text-white font-pop text-xs font-semibold"
          >
            <FaBars /> {t('menu')}
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-72 shrink-0 sticky top-28">
            <SidebarContent
              initials={initials}
              navItems={navItems}
              user={user}
              t={t}
              onLogout={handleLogout}
            />
          </aside>

          {/* Main Content */}
          <div className="flex-1 min-w-0 w-full">
            <Outlet />
          </div>
        </div>
      </Container>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="fixed top-0 left-0 bottom-0 w-[300px] bg-gry p-4 overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <span className="font-pop font-bold text-primary">{t('accountMenu')}</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="w-8 h-8 rounded-full bg-white text-gray-600 flex items-center justify-center shadow-sm"
                aria-label="Close account menu"
              >
                <FaTimes size={14} />
              </button>
            </div>
            <SidebarContent
              initials={initials}
              navItems={navItems}
              user={user}
              t={t}
              onLogout={handleLogout}
              onLinkClick={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default CustomerLayout
