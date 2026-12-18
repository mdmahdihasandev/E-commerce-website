import React, { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { FaTimes } from 'react-icons/fa'
import { useTranslation } from '../../hooks/useTranslation'

// eslint-disable-next-line react-refresh/only-export-components
export const PAYMENT_LABELS = {
  cod: 'Cash on Delivery',
  bkash: 'bKash',
  nagad: 'Nagad',
  bank: 'Bank transfer',
  card: 'Card / Bank',
}

// eslint-disable-next-line react-refresh/only-export-components
export const getPaymentLabel = (method, t) => {
  const keyMap = {
    cod: 'codLabel',
    bkash: 'bkashLabel',
    nagad: 'nagadLabel',
    bank: 'bankTransferLabel',
    card: 'cardLabel',
  }
  const key = keyMap[method]
  return key && t ? t(key) : PAYMENT_LABELS[method] || method
}

const BADGE_STYLES = {
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  shipped: 'bg-blue-50 text-blue-700 border-blue-200',
  processing: 'bg-amber-50 text-amber-800 border-amber-200',
  pending: 'bg-yellow-50 text-yellow-800 border-yellow-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
  failed: 'bg-red-50 text-red-700 border-red-200',
  blocked: 'bg-red-50 text-red-700 border-red-200',
  hidden: 'bg-gray-100 text-gray-600 border-gray-200',
  inactive: 'bg-gray-100 text-gray-600 border-gray-200',
  refunded: 'bg-purple-50 text-purple-700 border-purple-200',
  customer: 'bg-primary/10 text-primary border-primary/20',
}

export const StatusBadge = ({ status, className = '' }) => {
  const { t } = useTranslation()
  const key = String(status || 'pending').toLowerCase()
  const style = BADGE_STYLES[key] || 'bg-gray-100 text-gray-700 border-gray-200'
  const translated = t(`status_${key}`)
  const label = translated !== `status_${key}` ? translated : status
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border font-pop capitalize ${style} ${className}`}
    >
      {label}
    </span>
  )
}

export const StatCard = ({ title, value, subtitle, icon: Icon, accent = false }) => (
  <div
    className={`rounded-2xl p-5 border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg ${
      accent
        ? 'bg-primary text-white border-primary shadow-md'
        : 'bg-white text-gray-900 border-gray-100 shadow-sm'
    }`}
  >
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className={`text-xs font-medium uppercase tracking-wider font-pop ${accent ? 'text-white/70' : 'text-gray-500'}`}>
          {title}
        </p>
        <p className={`text-2xl sm:text-3xl font-bold font-pop mt-2 ${accent ? 'text-accent' : 'text-primary'}`}>
          {value}
        </p>
        {subtitle && (
          <p className={`text-xs font-pop mt-1.5 ${accent ? 'text-white/75' : 'text-gray-500'}`}>
            {subtitle}
          </p>
        )}
      </div>
      {Icon && (
        <span
          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
            accent ? 'bg-accent text-primary' : 'bg-gry text-primary'
          }`}
        >
          <Icon className="text-lg" />
        </span>
      )}
    </div>
  </div>
)

export const SectionCard = ({ title, subtitle, action, children, className = '' }) => (
  <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden ${className}`}>
    {(title || action) && (
      <div className="px-5 sm:px-6 py-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
        <div>
          {title && <h2 className="font-pop font-bold text-base sm:text-lg text-gray-900">{title}</h2>}
          {subtitle && <p className="font-pop text-xs text-gray-500 mt-0.5">{subtitle}</p>}
        </div>
        {action && <div>{action}</div>}
      </div>
    )}
    <div className="p-5 sm:p-6">{children}</div>
  </div>
)

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="text-center py-12 px-4">
    {Icon && (
      <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gry text-primary flex items-center justify-center">
        <Icon className="text-2xl" />
      </div>
    )}
    <h3 className="font-pop font-bold text-lg text-gray-900 mb-1.5">{title}</h3>
    {description && <p className="font-pop text-sm text-gray-500 max-w-md mx-auto mb-5">{description}</p>}
    {action}
  </div>
)

export const Modal = ({ open, onClose, title, children, maxWidth = 'max-w-xl' }) => {
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/55 backdrop-blur-[1px]" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        className={`relative bg-white rounded-2xl shadow-2xl w-full ${maxWidth} max-h-[90vh] flex flex-col overflow-hidden animate-[fadeUp_0.2s_ease-out]`}
      >
        <div className="px-6 py-4 bg-primary text-white flex items-center justify-between shrink-0">
          <h3 className="font-pop font-bold text-base sm:text-lg text-white">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-accent hover:text-primary flex items-center justify-center transition-colors"
          >
            <FaTimes size={13} />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>,
    document.body
  )
}
