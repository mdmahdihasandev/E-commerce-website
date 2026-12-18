import React from 'react'
import {
  CheckCircle2,
  Clock,
  PackageCheck,
  Truck,
  XCircle,
  AlertCircle,
} from 'lucide-react'
import type { OrderStatus, PaymentStatus, ReviewStatus } from '../../types/admin'

export const OrderStatusBadge: React.FC<{ status: OrderStatus }> = ({ status }) => {
  const styles: Record<OrderStatus, { cls: string; icon: React.ReactNode }> = {
    Pending: {
      cls: 'bg-amber-50 text-amber-800 border-amber-200',
      icon: <Clock className="w-3.5 h-3.5 shrink-0" />,
    },
    Processing: {
      cls: 'bg-sky-50 text-sky-800 border-sky-200',
      icon: <PackageCheck className="w-3.5 h-3.5 shrink-0" />,
    },
    Shipped: {
      cls: 'bg-indigo-50 text-indigo-800 border-indigo-200',
      icon: <Truck className="w-3.5 h-3.5 shrink-0" />,
    },
    Delivered: {
      cls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />,
    },
    Cancelled: {
      cls: 'bg-red-50 text-red-700 border-red-200',
      icon: <XCircle className="w-3.5 h-3.5 shrink-0" />,
    },
  }

  const current = styles[status] || styles.Pending

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold whitespace-nowrap ${current.cls}`}
    >
      {current.icon}
      <span>{status}</span>
    </span>
  )
}

export const PaymentStatusBadge: React.FC<{ status: PaymentStatus }> = ({ status }) => {
  const cls =
    status === 'Paid'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : status === 'Refunded'
      ? 'bg-slate-100 text-slate-700 border-slate-200'
      : 'bg-amber-50 text-amber-800 border-amber-200'

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-xs font-medium whitespace-nowrap ${cls}`}>
      {status === 'Paid' ? (
        <CheckCircle2 className="w-3 h-3 shrink-0" />
      ) : status === 'Pending' ? (
        <Clock className="w-3 h-3 shrink-0" />
      ) : (
        <AlertCircle className="w-3 h-3 shrink-0" />
      )}
      <span>{status}</span>
    </span>
  )
}

export const ReviewStatusBadge: React.FC<{ status: ReviewStatus }> = ({ status }) => {
  const map: Record<ReviewStatus, string> = {
    approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    pending: 'bg-amber-50 text-amber-800 border-amber-200',
    rejected: 'bg-red-50 text-red-700 border-red-200',
  }
  const label = status.charAt(0).toUpperCase() + status.slice(1)
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md border text-xs font-semibold whitespace-nowrap ${map[status]}`}>
      {label}
    </span>
  )
}
