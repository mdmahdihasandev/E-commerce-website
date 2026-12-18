import React from 'react'
import { Link } from 'react-router'
import { useSelector } from 'react-redux'
import { selectUser, selectUserAddresses } from '../../slices/authSlice'
import { selectCustomerOrders } from '../../slices/orderSlice'
import { selectCartCount } from '../../slices/cartSlice'
import { selectWishlistCount } from '../../slices/wishlistSlice'
import { useFormatPrice } from '../../hooks/useFormatPrice'
import { useTranslation } from '../../hooks/useTranslation'
import { SectionCard, StatCard, StatusBadge, EmptyState } from '../../components/dashboard/DashboardUI'
import {
  FaShoppingBag,
  FaShippingFast,
  FaWallet,
  FaHeart,
  FaShoppingCart,
  FaMapMarkerAlt,
  FaArrowRight,
} from 'react-icons/fa'

const CustomerOverview = () => {
  const user = useSelector(selectUser)
  const orders = useSelector(selectCustomerOrders)
  const cartCount = useSelector(selectCartCount)
  const wishlistCount = useSelector(selectWishlistCount)
  const addresses = useSelector(selectUserAddresses)
  const formatPrice = useFormatPrice()
  const { t, language } = useTranslation()

  const activeOrders = orders.filter((o) => !['Delivered', 'Cancelled'].includes(o.status)).length
  const totalSpent = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + Number(o.total || 0), 0)

  const memberSince = user?.joinedAt
    ? new Date(user.joinedAt).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-GB', { month: 'short', year: 'numeric' })
    : t('recent')

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-primary rounded-2xl p-6 sm:p-8 text-white relative overflow-hidden shadow-md">
        <div
          className="absolute inset-0 opacity-[0.08] pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, #FFC928 1px, transparent 0)',
            backgroundSize: '24px 24px',
          }}
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-accent text-primary text-xs font-bold font-pop mb-2">
              {t('memberSince', { d: memberSince })}
            </span>
            <h1 className="font-pop text-2xl sm:text-3xl font-bold text-white">
              {t('welcomeBack', { name: user?.name || t('status_customer') })}
            </h1>
            <p className="font-pop text-sm text-white/75 mt-1">
              {t('custWelcomeSub')}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link to="/account/tracking" className="btn-accent px-5 py-2.5 text-xs sm:text-sm">
              <FaShippingFast /> {t('trackOrder')}
            </Link>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/30 text-white hover:bg-white hover:text-primary font-pop text-xs sm:text-sm font-semibold transition-colors"
            >
              {t('browseShop')}
            </Link>
          </div>
        </div>
      </div>

      {/* Real KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title={t('totalOrders')}
          value={orders.length}
          subtitle={t('activeInProgress', { n: activeOrders })}
          icon={FaShoppingBag}
          accent
        />
        <StatCard
          title={t('totalSpent')}
          value={formatPrice(totalSpent)}
          subtitle={t('acrossNonCancelled')}
          icon={FaWallet}
        />
        <StatCard
          title={t('wishlistAndCart')}
          value={`${wishlistCount} / ${cartCount}`}
          subtitle={t('savedItemsInCart')}
          icon={FaHeart}
        />
        <StatCard
          title={t('savedAddressesTitle')}
          value={addresses.length}
          subtitle={addresses.find((a) => a.isDefault)?.city || t('addDeliveryAddressHint')}
          icon={FaMapMarkerAlt}
        />
      </div>

      {/* Recent Orders */}
      <SectionCard
        title={t('recentOrders')}
        subtitle={t('recentOrdersSub')}
        action={
          <Link to="/account/orders" className="font-pop text-sm font-semibold text-primary hover:underline inline-flex items-center gap-1.5">
            {t('viewAllPlain')} <FaArrowRight size={11} />
          </Link>
        }
      >
        {orders.length === 0 ? (
          <EmptyState
            icon={FaShoppingCart}
            title={t('noOrdersPlacedYet')}
            description={t('noOrdersPlacedDesc')}
            action={
              <Link to="/shop" className="btn-primary px-6 py-2.5 text-sm">
                {t('startShopping')}
              </Link>
            }
          />
        ) : (
          <div className="space-y-3">
            {orders.slice(0, 4).map((order) => (
              <Link
                key={order.id}
                to={`/account/orders/${order.id}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-gray-100 hover:border-primary hover:bg-gry/50 transition-all"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-pop font-bold text-primary text-sm">{order.id}</span>
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="font-pop text-xs text-gray-500">
                    {t('placedOnMeta', { date: order.date, count: order.items?.length || 0, trk: order.trackingNumber })}
                  </p>
                </div>
                <div className="sm:text-right flex sm:block items-center justify-between">
                  <p className="font-pop font-bold text-base text-gray-900">{formatPrice(order.total)}</p>
                  <span className="font-pop text-xs text-primary font-semibold">{t('viewDetailsArrow')}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  )
}

export default CustomerOverview
