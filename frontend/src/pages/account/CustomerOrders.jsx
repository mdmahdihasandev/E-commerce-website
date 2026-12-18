import React, { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useDispatch, useSelector } from 'react-redux'
import { selectCustomerOrders, cancelCustomerOrder } from '../../slices/orderSlice'
import { selectUser } from '../../slices/authSlice'
import { addToCart } from '../../slices/cartSlice'
import { useFormatPrice } from '../../hooks/useFormatPrice'
import { useTranslation } from '../../hooks/useTranslation'
import { getLocalizedProduct } from '../../data/siteTranslationsBn'
import { EmptyState, getPaymentLabel, SectionCard, StatusBadge } from '../../components/dashboard/DashboardUI'
import { FaSearch, FaShoppingBag, FaRedo } from 'react-icons/fa'
import { toast } from 'react-toastify'

const STATUS_FILTERS = ['All', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']

const CustomerOrders = () => {
  const dispatch = useDispatch()
  const user = useSelector(selectUser)
  const orders = useSelector(selectCustomerOrders)
  const formatPrice = useFormatPrice()
  const { t, language } = useTranslation()
  const [statusFilter, setStatusFilter] = useState('All')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return orders.filter((o) => {
      const matchStatus = statusFilter === 'All' || o.status === statusFilter
      const matchQuery =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.trackingNumber?.toLowerCase().includes(q) ||
        o.items?.some((i) => i.name?.toLowerCase().includes(q))
      return matchStatus && matchQuery
    })
  }, [orders, statusFilter, query])

  const handleReorder = (order) => {
    order.items?.forEach((item) => {
      for (let i = 0; i < (item.qty || 1); i += 1) {
        dispatch(addToCart(item))
      }
    })
    toast.success(t('reorderedToCart', { id: order.id }))
  }

  const handleCancel = (orderId) => {
    dispatch(cancelCustomerOrder({ id: orderId, userId: user?.id, email: user?.email }))
    toast.info(t('orderCancelledMsg', { id: orderId }))
  }

  return (
    <SectionCard
      title={t('custOrders')}
      subtitle={t('showingXofYOrders', { x: filtered.length, y: orders.length })}
    >
      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold font-pop transition-colors ${
                statusFilter === st
                  ? 'bg-primary text-white'
                  : 'bg-gry text-gray-600 hover:bg-gray-200'
              }`}
            >
              {t(`status_${st.toLowerCase()}`)}
            </button>
          ))}
        </div>
        <div className="relative w-full md:w-64">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchOrderIdOrItem')}
            className="fromInput pl-9 py-2 text-xs font-pop"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FaShoppingBag}
          title={t('noMatchingOrders')}
          description={orders.length === 0 ? t('noOrdersYet') : t('tryClearingFilter')}
          action={
            <Link to="/shop" className="btn-primary px-6 py-2.5 text-sm">
              {t('browseProducts')}
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => (
            <div
              key={order.id}
              className="border border-gray-200 rounded-xl p-4 hover:border-primary/50 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link to={`/account/orders/${order.id}`} className="font-pop font-bold text-primary hover:underline">
                    {order.id}
                  </Link>
                  <StatusBadge status={order.status} />
                  <StatusBadge status={order.paymentStatus} />
                </div>
                <div className="font-pop text-xs text-gray-500">
                  {order.date} · {getPaymentLabel(order.payment, t)}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3">
                <div className="font-pop text-sm text-gray-700">
                  <p className="font-medium">
                    {order.items?.length || 0} {t('itemPlural')}:{' '}
                    <span className="text-gray-500">
                      {order.items?.map((i) => `${getLocalizedProduct(i, language).name} (×${i.qty})`).slice(0, 2).join(', ')}
                      {(order.items?.length || 0) > 2 ? ` ${t('moreItemsCount', { n: order.items.length - 2 })}` : ''}
                    </span>
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">{t('trackingId')}: {order.trackingNumber}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <span className="font-pop font-bold text-base text-primary mr-2">
                    {formatPrice(order.total)}
                  </span>
                  <Link
                    to={`/account/orders/${order.id}`}
                    className="px-3.5 py-1.5 rounded-full bg-gry hover:bg-primary hover:text-white text-primary text-xs font-semibold font-pop transition-colors"
                  >
                    {t('detailsBtn')}
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleReorder(order)}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-accent/25 hover:bg-accent text-primary text-xs font-semibold font-pop transition-colors"
                  >
                    <FaRedo size={10} /> {t('reorderBtn')}
                  </button>
                  {['Pending', 'Processing'].includes(order.status) && (
                    <button
                      type="button"
                      onClick={() => handleCancel(order.id)}
                      className="px-3.5 py-1.5 rounded-full border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold font-pop transition-colors"
                    >
                      {t('cancelBtn')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  )
}

export default CustomerOrders
