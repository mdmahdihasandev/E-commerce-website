import React, { useMemo } from 'react'
import { Link } from 'react-router'
import {
  ShoppingBag,
  Clock,
  PackageCheck,
  Truck,
  CheckCircle2,
  XCircle,
  ArrowRight,
  AlertTriangle,
  MessageSquare,
  Star,
} from 'lucide-react'
import { useAdmin } from '../context/AdminContext'
import { formatBDT } from '../utils/format'
import { OrderStatusBadge, PaymentStatusBadge } from '../components/common/StatusBadge'
import { ImageWithFallback } from '../components/common/ImageWithFallback'

export const OverviewPage: React.FC = () => {
  const { orders, orderStats, products, reviews, questions, coupons, banners } = useAdmin()

  const lowStockProducts = useMemo(
    () => products.filter((p) => Number(p.stock) <= 10).sort((a, b) => a.stock - b.stock),
    [products]
  )

  const recentOrders = useMemo(
    () => [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 6),
    [orders]
  )

  // 7-day order & revenue breakdown
  const dailyTrend = useMemo(() => {
    const days: Array<{ label: string; key: string; orders: number; revenue: number }> = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const key = d.toISOString().slice(0, 10)
      const label = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
      days.push({ label, key, orders: 0, revenue: 0 })
    }
    orders.forEach((o) => {
      if (o.status === 'Cancelled') return
      const key = (o.createdAt || '').slice(0, 10)
      const slot = days.find((d) => d.key === key)
      if (slot) {
        slot.orders += 1
        slot.revenue += Number(o.total || 0)
      }
    })
    return days
  }, [orders])

  const maxDailyRevenue = Math.max(1, ...dailyTrend.map((d) => d.revenue))

  const statusBreakdown = [
    { label: 'Pending', count: orderStats.pending, color: 'bg-amber-500', icon: Clock },
    { label: 'Processing', count: orderStats.processing, color: 'bg-sky-500', icon: PackageCheck },
    { label: 'Shipped', count: orderStats.shipped, color: 'bg-indigo-500', icon: Truck },
    { label: 'Delivered', count: orderStats.delivered, color: 'bg-emerald-600', icon: CheckCircle2 },
    { label: 'Cancelled', count: orderStats.cancelled, color: 'bg-red-500', icon: XCircle },
  ]

  const pendingReviewsCount = reviews.filter((r) => r.status === 'pending').length
  const unansweredQnaCount = questions.filter((q) => !q.answer?.trim()).length
  const activeCouponsCount = coupons.filter((c) => c.active).length
  const activeBannersCount = banners.filter((b) => b.active).length

  return (
    <div className="space-y-6">
      {/* Primary Financial & Order Summary */}
      <section aria-label="Order and revenue summary">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Orders & Storefront Summary</h2>
            <p className="text-xs text-slate-500">
              Live overview of order fulfillment, revenue, inventory, and active storefront content.
            </p>
          </div>
          <Link to="/orders" className="btn-primary text-xs px-3.5 py-2">
            <span>Manage All Orders</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
          <Link
            to="/orders"
            className="rounded-xl border border-slate-200 bg-white p-4 hover:border-brand transition-colors"
          >
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-medium">Total Orders</span>
              <ShoppingBag className="w-4 h-4 text-brand" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-2 font-mono tabular-nums">
              {orderStats.total}
            </p>
            <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
              Avg {formatBDT(orderStats.averageOrderValue)}
            </p>
          </Link>

          <Link
            to="/orders?status=Pending"
            className="rounded-xl border border-slate-200 bg-white p-4 hover:border-amber-400 transition-colors"
          >
            <div className="flex items-center justify-between text-amber-700">
              <span className="text-xs font-semibold">Pending</span>
              <Clock className="w-4 h-4" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-2 font-mono tabular-nums">
              {orderStats.pending}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">Awaiting confirmation</p>
          </Link>

          <Link
            to="/orders?status=Processing"
            className="rounded-xl border border-slate-200 bg-white p-4 hover:border-sky-400 transition-colors"
          >
            <div className="flex items-center justify-between text-sky-700">
              <span className="text-xs font-semibold">Processing</span>
              <PackageCheck className="w-4 h-4" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-2 font-mono tabular-nums">
              {orderStats.processing}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">Packing at hub</p>
          </Link>

          <Link
            to="/orders?status=Shipped"
            className="rounded-xl border border-slate-200 bg-white p-4 hover:border-indigo-400 transition-colors"
          >
            <div className="flex items-center justify-between text-indigo-700">
              <span className="text-xs font-semibold">Shipped</span>
              <Truck className="w-4 h-4" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-2 font-mono tabular-nums">
              {orderStats.shipped}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">In courier transit</p>
          </Link>

          <Link
            to="/orders?status=Delivered"
            className="rounded-xl border border-slate-200 bg-white p-4 hover:border-emerald-400 transition-colors"
          >
            <div className="flex items-center justify-between text-emerald-700">
              <span className="text-xs font-semibold">Delivered</span>
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-2 font-mono tabular-nums">
              {orderStats.delivered}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">Completed orders</p>
          </Link>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <span className="text-xs font-medium text-slate-500">Gross Revenue</span>
            <p className="text-2xl font-bold text-brand mt-2 font-mono tabular-nums">
              {formatBDT(orderStats.grossRevenue)}
            </p>
            <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
              Paid {formatBDT(orderStats.paidRevenue)} · COD {formatBDT(orderStats.pendingCollection)}
            </p>
          </div>
        </div>
      </section>

      {/* Revenue Trend + Order Status Distribution */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-bold text-slate-900">7-Day Order Volume & Revenue</h3>
              <p className="text-xs text-slate-500">Excludes cancelled orders</p>
            </div>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              Peak: {formatBDT(maxDailyRevenue)}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2.5 items-end h-44 pt-4">
            {dailyTrend.map((day) => {
              const heightPct = day.revenue > 0 ? Math.max(12, Math.round((day.revenue / maxDailyRevenue) * 100)) : 4
              return (
                <div key={day.key} className="flex flex-col items-center h-full justify-end group">
                  <span className="text-[10px] font-mono text-slate-600 mb-1.5 tabular-nums opacity-90">
                    {day.orders > 0 ? `${day.orders} ord` : '0'}
                  </span>
                  <div className="w-full max-w-[44px] bg-slate-100 rounded-md h-28 flex items-end overflow-hidden">
                    <div
                      className={`w-full rounded-md transition-all ${
                        day.revenue > 0 ? 'bg-brand group-hover:bg-brand-light' : 'bg-slate-200'
                      }`}
                      style={{ height: `${heightPct}%` }}
                      title={`${day.label}: ${day.orders} orders · ${formatBDT(day.revenue)}`}
                    />
                  </div>
                  <span className="text-[11px] text-slate-500 mt-2 font-mono">{day.label}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Order Fulfillment Breakdown</h3>
            <p className="text-xs text-slate-500 mb-4">Distribution across all {orderStats.total} orders</p>
            <div className="space-y-3">
              {statusBreakdown.map(({ label, count, color, icon: Icon }) => {
                const pct = orderStats.total > 0 ? Math.round((count / orderStats.total) * 100) : 0
                return (
                  <div key={label}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="flex items-center gap-1.5 font-medium text-slate-700">
                        <Icon className="w-3.5 h-3.5 text-slate-500" />
                        <span>{label}</span>
                      </span>
                      <span className="font-mono text-slate-700 tabular-nums">
                        {count} <span className="text-slate-400">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
            <Link to="/coupons" className="p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors">
              <span className="text-slate-500 block">Active Coupons</span>
              <span className="font-bold text-slate-900 font-mono text-sm tabular-nums">{activeCouponsCount}</span>
            </Link>
            <Link to="/storefront-cms" className="p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors">
              <span className="text-slate-500 block">Active Hero Banners</span>
              <span className="font-bold text-slate-900 font-mono text-sm tabular-nums">{activeBannersCount}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Recent Orders + Operational Alerts */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Recent Orders</h3>
              <p className="text-xs text-slate-500">Latest orders placed on the storefront</p>
            </div>
            <Link to="/orders" className="text-xs font-semibold text-brand hover:underline whitespace-nowrap">
              View all
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-4">Order</th>
                  <th className="py-2.5 px-4">Customer</th>
                  <th className="py-2.5 px-4">Payment</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4">
                      <Link to={`/orders?orderId=${order.id}`} className="font-mono font-semibold text-xs text-brand hover:underline">
                        {order.id}
                      </Link>
                      <span className="block text-[11px] text-slate-500">{order.date}</span>
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="font-medium text-slate-900 block truncate max-w-[160px]">{order.customerName}</span>
                      <span className="text-[11px] text-slate-500">{order.shipping?.city || 'Bangladesh'}</span>
                    </td>
                    <td className="py-2.5 px-4">
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="py-2.5 px-4">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums">
                      {formatBDT(order.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-5">
          {/* Low Stock Alerts */}
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <h3 className="text-sm font-bold text-slate-900">Low Stock Alerts</h3>
              </div>
              <Link to="/products?filter=low" className="text-xs font-semibold text-brand hover:underline">
                Manage
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {lowStockProducts.length === 0 ? (
                <p className="p-5 text-xs text-slate-500">All products have healthy inventory levels.</p>
              ) : (
                lowStockProducts.slice(0, 4).map((p) => (
                  <div key={p.id} className="px-4 py-3 flex items-center gap-3">
                    <ImageWithFallback src={p.image} alt={p.name} className="w-9 h-9 rounded-md object-contain bg-slate-50 border border-slate-200 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-900 truncate">{p.name}</p>
                      <p className="text-[11px] text-slate-500">{p.categoryName}</p>
                    </div>
                    <span className={`font-mono text-xs font-bold tabular-nums shrink-0 ${p.stock === 0 ? 'text-red-600' : 'text-amber-700'}`}>
                      {p.stock === 0 ? 'Out' : `${p.stock} left`}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Moderation Queue */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Action Queue</h3>
            <Link
              to="/reviews?tab=reviews"
              className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-brand transition-colors"
            >
              <span className="flex items-center gap-2.5 text-xs font-semibold text-slate-700">
                <Star className="w-4 h-4 text-amber-500" />
                Pending Product Reviews
              </span>
              <span className="font-mono text-xs font-bold text-slate-900 tabular-nums">{pendingReviewsCount}</span>
            </Link>
            <Link
              to="/reviews?tab=qna"
              className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-brand transition-colors"
            >
              <span className="flex items-center gap-2.5 text-xs font-semibold text-slate-700">
                <MessageSquare className="w-4 h-4 text-brand" />
                Unanswered Customer Q&A
              </span>
              <span className="font-mono text-xs font-bold text-slate-900 tabular-nums">{unansweredQnaCount}</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
