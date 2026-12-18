import React from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { useSelector } from 'react-redux'
import { selectCustomerOrders } from '../../slices/orderSlice'
import { useFormatPrice } from '../../hooks/useFormatPrice'
import { useTranslation } from '../../hooks/useTranslation'
import { getLocalizedProduct } from '../../data/siteTranslationsBn'
import { resolveProductImage } from '../../utils/productImage'
import { getPaymentLabel, SectionCard, StatusBadge } from '../../components/dashboard/DashboardUI'

const CustomerOrderDetails = () => {
  const { id } = useParams()
  const orders = useSelector(selectCustomerOrders)
  const order = orders.find((o) => o.id === id)
  const formatPrice = useFormatPrice()
  const { t, language } = useTranslation()

  if (!order) return <Navigate to="/account/orders" replace />

  return (
    <div className="space-y-6">
      <SectionCard
        title={t('orderTitle', { id: order.id })}
        subtitle={t('placedOnTracking', { date: order.date, trk: order.trackingNumber })}
        action={
          <div className="flex items-center gap-2">
            <StatusBadge status={order.status} />
            <StatusBadge status={order.paymentStatus} />
          </div>
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <Link to="/account/orders" className="text-primary font-pop text-sm font-semibold hover:underline">
            {t('backToMyOrders')}
          </Link>
          <Link
            to={`/account/tracking?order=${order.id}`}
            className="btn-accent px-4 py-1.5 text-xs"
          >
            {t('trackShipment')}
          </Link>
        </div>

        <div className="border border-gray-200 rounded-xl overflow-hidden mb-6">
          <div className="grid grid-cols-[2fr_1fr_1fr] bg-gry p-3.5 font-pop text-xs font-semibold text-gray-600">
            <span>{t('product')}</span>
            <span className="text-center">{t('qtyShortLabel')}</span>
            <span className="text-right">{t('subtotal')}</span>
          </div>
          {order.items?.map((item) => {
            const locItem = getLocalizedProduct(item, language)
            return (
              <div
                key={item.id}
                className="grid grid-cols-[2fr_1fr_1fr] items-center p-3.5 border-t border-gray-100 font-pop text-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {resolveProductImage(item) && <img
                    src={resolveProductImage(item)}
                    alt={locItem.name}
                    className="w-12 h-12 object-contain bg-gray-50 rounded-lg p-1 shrink-0"
                  />}
                  <Link to={`/product/${item.id}`} className="line-clamp-2 hover:text-primary font-medium">
                    {locItem.name}
                  </Link>
                </div>
                <span className="text-center font-semibold">{item.qty}</span>
                <span className="text-right font-semibold">{formatPrice(item.price * item.qty)}</span>
              </div>
            )
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4 font-pop">
            {order.shipping && typeof order.shipping === 'object' && (
              <div className="p-4 rounded-xl bg-gry">
                <h3 className="font-semibold text-sm text-gray-900 mb-2">{t('shippingAddress')}</h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  {order.shipping.firstName} {order.shipping.lastName}
                  <br />
                  {order.shipping.address}
                  <br />
                  {order.shipping.area ? `${order.shipping.area}, ` : ''}{order.shipping.city}
                  <br />
                  {order.shipping.email} · {order.shipping.phone}
                </p>
              </div>
            )}
            <div className="p-4 rounded-xl bg-gry">
              <h3 className="font-semibold text-sm text-gray-900 mb-1">{t('paymentDetails')}</h3>
              <p className="text-xs sm:text-sm text-gray-600">
                {t('methodTxn', { method: getPaymentLabel(order.payment, t), txn: order.transactionId })}
              </p>
            </div>
          </div>

          <div className="bg-gry p-5 rounded-xl font-pop h-fit">
            <h3 className="font-bold text-sm text-gray-900 mb-3">{t('orderSummary')}</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>{t('subtotal')}</span>
                <span>{formatPrice(order.subtotal ?? order.total)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>{t('discount')} {order.couponCode ? `(${order.couponCode})` : ''}</span>
                  <span>-{formatPrice(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>{t('shipping')}</span>
                <span>{(order.shippingFee ?? 0) === 0 ? t('free') : formatPrice(order.shippingFee)}</span>
              </div>
              <div className="flex justify-between font-bold text-base text-gray-900 border-t border-gray-300 pt-3 mt-2">
                <span>{t('orderTotal')}</span>
                <span className="text-primary">{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  )
}

export default CustomerOrderDetails
