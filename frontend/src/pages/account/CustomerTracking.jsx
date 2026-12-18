import React, { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useSelector } from 'react-redux'
import { selectCustomerOrders } from '../../slices/orderSlice'
import { EmptyState, SectionCard, StatusBadge } from '../../components/dashboard/DashboardUI'
import { useTranslation } from '../../hooks/useTranslation'
import { FaBoxOpen, FaCheck, FaSearch, FaShippingFast, FaTimesCircle, FaTruck } from 'react-icons/fa'

const TRACK_STEPS = [
  { key: 'Pending', labelKey: 'stepOrderPlaced' },
  { key: 'Processing', labelKey: 'stepPackedConfirmed' },
  { key: 'Shipped', labelKey: 'stepInTransit' },
  { key: 'Delivered', labelKey: 'stepDelivered' },
]

const CustomerTracking = () => {
  const [searchParams] = useSearchParams()
  const orders = useSelector(selectCustomerOrders)
  const { t } = useTranslation()
  const initialId = searchParams.get('order') || orders[0]?.id || ''
  const [lookup, setLookup] = useState(initialId)

  const matchedOrder = useMemo(() => {
    const clean = lookup.trim().toLowerCase()
    if (!clean) return orders[0] || null
    return orders.find(
      (o) =>
        o.id.toLowerCase() === clean ||
        o.trackingNumber?.toLowerCase() === clean
    )
  }, [lookup, orders])

  const activeStepIdx = matchedOrder
    ? Math.max(0, TRACK_STEPS.findIndex((s) => s.key === matchedOrder.status))
    : 0

  return (
    <div className="space-y-6">
      <SectionCard
        title={t('custTracking')}
        subtitle={t('orderTrackingSub')}
      >
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
            <input
              type="text"
              value={lookup}
              onChange={(e) => setLookup(e.target.value)}
              placeholder={t('trackingInputPlaceholder')}
              className="fromInput pl-9 font-pop"
            />
          </div>
        </div>

        {orders.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="font-pop text-xs text-gray-500 mr-1">{t('yourOrdersLabel')}</span>
            {orders.slice(0, 6).map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => setLookup(o.id)}
                className={`px-3 py-1 rounded-full text-xs font-semibold font-pop border transition-colors ${
                  matchedOrder?.id === o.id
                    ? 'bg-primary text-white border-primary'
                    : 'bg-gry text-gray-700 border-gray-200 hover:border-primary'
                }`}
              >
                {o.id}
              </button>
            ))}
          </div>
        )}

        {!matchedOrder ? (
          <EmptyState
            icon={FaShippingFast}
            title={orders.length === 0 ? t('noOrdersToTrack') : t('orderNotFound')}
            description={
              orders.length === 0
                ? t('placeOrderToTrack')
                : t('checkOrderIdHint')
            }
            action={
              <Link to="/shop" className="btn-primary px-6 py-2.5 text-sm">
                {t('exploreShop')}
              </Link>
            }
          />
        ) : (
          <div className="space-y-6">
            <div className="bg-gry rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-pop text-xs text-gray-500">{t('orderReference')}</p>
                <p className="font-pop font-bold text-lg text-primary">{matchedOrder.id}</p>
                <p className="font-pop text-xs text-gray-500 mt-0.5">
                  {t('trackingId')}: <span className="font-semibold text-gray-800">{matchedOrder.trackingNumber}</span>
                </p>
              </div>
              <div className="text-left sm:text-right">
                <StatusBadge status={matchedOrder.status} className="mb-1" />
                <p className="font-pop text-xs text-gray-500">
                  {t('destinationLabel', { city: matchedOrder.shipping?.city || 'Bangladesh' })}
                </p>
              </div>
            </div>

            {matchedOrder.status === 'Cancelled' ? (
              <div className="p-5 rounded-xl border border-red-200 bg-red-50 flex items-center gap-3 text-red-700 font-pop text-sm">
                <FaTimesCircle className="text-xl shrink-0" />
                <div>
                  <p className="font-bold">{t('orderWasCancelled')}</p>
                  <p className="text-xs mt-0.5">
                    {t('refundStatusNote', {
                      status: t(`status_${String(matchedOrder.paymentStatus || '').toLowerCase()}`),
                    })}
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {TRACK_STEPS.map((step, idx) => {
                  const completed = idx <= activeStepIdx
                  const current = idx === activeStepIdx
                  return (
                    <div
                      key={step.key}
                      className={`p-4 rounded-xl border transition-all ${
                        current
                          ? 'border-primary bg-primary text-white shadow-md'
                          : completed
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-gray-200 bg-white text-gray-400'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                            current
                              ? 'bg-accent text-primary'
                              : completed
                              ? 'bg-emerald-600 text-white'
                              : 'bg-gray-100 text-gray-400'
                          }`}
                        >
                          {completed ? <FaCheck size={10} /> : idx + 1}
                        </span>
                        {idx === 2 ? <FaTruck /> : <FaBoxOpen />}
                      </div>
                      <p className="font-pop font-semibold text-xs sm:text-sm">{t(step.labelKey)}</p>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Activity Log */}
            <div>
              <h3 className="font-pop font-bold text-sm text-gray-900 mb-3">{t('shipmentActivityLog')}</h3>
              <div className="space-y-3 border-l-2 border-primary/20 ml-2 pl-5">
                {(matchedOrder.timeline || []).map((entry, idx) => {
                  const stKey = `status_${String(entry.status || '').toLowerCase()}`
                  const statusLabel = t(stKey) === stKey ? entry.status : t(stKey)
                  return (
                    <div key={idx} className="relative">
                      <span className="absolute -left-[27px] top-1.5 w-3 h-3 rounded-full bg-accent border-2 border-primary" />
                      <p className="font-pop font-semibold text-sm text-gray-900">
                        {statusLabel}{' '}
                        <span className="font-normal text-xs text-gray-400 ml-2">{entry.date}</span>
                      </p>
                      <p className="font-pop text-xs text-gray-600 mt-0.5">{entry.note}</p>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}
      </SectionCard>
    </div>
  )
}

export default CustomerTracking
