import React, { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useSelector } from 'react-redux'
import { selectCustomerOrders } from '../../slices/orderSlice'
import { useFormatPrice } from '../../hooks/useFormatPrice'
import { useTranslation } from '../../hooks/useTranslation'
import { EmptyState, getPaymentLabel, SectionCard, StatusBadge } from '../../components/dashboard/DashboardUI'
import { FaCreditCard } from 'react-icons/fa'

const CustomerPayments = () => {
  const orders = useSelector(selectCustomerOrders)
  const formatPrice = useFormatPrice()
  const { t } = useTranslation()
  const [filter, setFilter] = useState('All')

  const transactions = useMemo(() => {
    return orders.filter((o) => filter === 'All' || o.paymentStatus === filter)
  }, [orders, filter])

  const totalPaid = orders
    .filter((o) => o.paymentStatus === 'Paid')
    .reduce((sum, o) => sum + Number(o.total || 0), 0)

  return (
    <SectionCard
      title={t('custPayments')}
      subtitle={t('paymentHistorySub', { amount: formatPrice(totalPaid) })}
      action={
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Paid', 'Pending', 'Refunded'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`px-3 py-1 rounded-full text-xs font-semibold font-pop ${
                filter === st ? 'bg-primary text-white' : 'bg-gry text-gray-600 hover:bg-gray-200'
              }`}
            >
              {t(`status_${st.toLowerCase()}`)}
            </button>
          ))}
        </div>
      }
    >
      {transactions.length === 0 ? (
        <EmptyState
          icon={FaCreditCard}
          title={t('noPaymentTransactions')}
          description={t('paymentHistoryEmptyDesc')}
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left font-pop text-sm">
            <thead>
              <tr className="bg-gry text-gray-600 text-xs uppercase">
                <th className="py-3 px-4 rounded-l-lg">{t('transactionId')}</th>
                <th className="py-3 px-4">{t('orderCol')}</th>
                <th className="py-3 px-4">{t('dateCol')}</th>
                <th className="py-3 px-4">{t('methodCol')}</th>
                <th className="py-3 px-4">{t('statusCol')}</th>
                <th className="py-3 px-4 text-right rounded-r-lg">{t('amountCol')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {transactions.map((o) => (
                <tr key={o.id} className="hover:bg-gry/40 transition-colors">
                  <td className="py-3.5 px-4 font-mono text-xs font-semibold text-gray-700">
                    {o.transactionId}
                  </td>
                  <td className="py-3.5 px-4">
                    <Link to={`/account/orders/${o.id}`} className="font-semibold text-primary hover:underline">
                      {o.id}
                    </Link>
                  </td>
                  <td className="py-3.5 px-4 text-gray-500 text-xs">{o.date}</td>
                  <td className="py-3.5 px-4 text-gray-700">{getPaymentLabel(o.payment, t)}</td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={o.paymentStatus} />
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold text-gray-900">{formatPrice(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  )
}

export default CustomerPayments
