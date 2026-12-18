import { useTranslation } from '../hooks/useTranslation'
import React, { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useDispatch, useSelector } from 'react-redux'
import Container from '../components/layout/Container'
import { selectCartItems, selectCartTotal, clearCart } from '../slices/cartSlice'
import { addOrder } from '../slices/orderSlice'
import { submitStoreOrder } from '../services/supabaseStorefront'
import { selectUser, selectUserAddresses } from '../slices/authSlice'
import { decrementStockAfterOrder } from '../slices/productSlice'
import {
  incrementCouponUsage,
  selectCoupons,
  selectSiteSettings,
  validateCouponCode,
} from '../slices/storeDataSlice'
import { useFormatPrice } from '../hooks/useFormatPrice'
import { resolveProductImage } from '../utils/productImage'
import { getLocalizedProduct } from '../data/siteTranslationsBn'
import { toast } from 'react-toastify'
import { FaCheckCircle, FaTag } from 'react-icons/fa'

const buildInitialForm = (user, addresses) => {
  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0]
  const fullName = defaultAddr?.fullName || user?.name || ''
  const parts = fullName.trim().split(/\s+/)
  return {
    firstName: parts[0] || '',
    lastName: parts.slice(1).join(' ') || '',
    email: user?.email || '',
    phone: defaultAddr?.phone || user?.phone || '',
    address: defaultAddr?.address || '',
    city: defaultAddr?.city || '',
    area: defaultAddr?.area || '',
    notes: '',
    payment: 'cod',
  }
}

const Checkout = () => {
  const { t, language } = useTranslation()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const formatPrice = useFormatPrice()
  const items = useSelector(selectCartItems)
  const total = useSelector(selectCartTotal)
  const user = useSelector(selectUser)
  const addresses = useSelector(selectUserAddresses)
  const coupons = useSelector(selectCoupons)
  const settings = useSelector(selectSiteSettings)

  const paymentMethods = [
    { id: 'cod', name: t('codLabel'), note: t('codNote'), enabled: true },
    { id: 'bkash', name: t('bkashLabel'), note: t('bkashNote'), accountHint: '+880 1607-084793', enabled: true },
    { id: 'nagad', name: t('nagadLabel'), note: t('nagadNote'), accountHint: '+880 1607-084793', enabled: true },
    { id: 'bank', name: t('bankTransferLabel'), note: t('bankTransferNote'), accountHint: 'Premier Bank PLC.\nAccount Name: MD AZHARUL ISLAM\nAccount Number: 01490212100006295\nBranch: Khilkhet Bot Tala Sub-Branch\nRouting Number: 235261777', enabled: true },
  ].map((fallback) => {
    const saved = settings?.paymentMethods?.find((method) => method.id === fallback.id)
    return saved ? { ...fallback, ...saved } : fallback
  }).filter((method) => method.enabled)
  if (!paymentMethods.length) paymentMethods.push({ id: 'cod', name: t('codLabel'), note: t('codNote'), enabled: true })
  const freeThreshold = Number(settings?.freeShippingThreshold ?? 3000)
  const flatRate = Number(settings?.flatShippingRate ?? 80)
  const shipping = total >= freeThreshold ? 0 : flatRate

  const [form, setForm] = useState(() => buildInitialForm(user, addresses))
  const [errors, setErrors] = useState({})
  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [placedGuestOrder, setPlacedGuestOrder] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [paymentReference, setPaymentReference] = useState('')
  const [paymentSender, setPaymentSender] = useState('')
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false)
  const [paymentDialogError, setPaymentDialogError] = useState('')
  const selectedPayment = paymentMethods.some((method) => method.id === form.payment)
    ? form.payment
    : paymentMethods[0].id

  const discount = useMemo(() => {
    if (!appliedCoupon) return 0
    const res = validateCouponCode(appliedCoupon.code, total, coupons)
    return res.valid ? res.discount : 0
  }, [appliedCoupon, total, coupons])

  const grandTotal = Math.max(0, total - discount + shipping)

  if (placedGuestOrder) {
    return (
      <Container className="py-16 text-center font-pop">
        <div className="max-w-xl mx-auto bg-white rounded-2xl border border-gray-100 shadow-lg p-8">
          <FaCheckCircle className="text-emerald-500 text-5xl mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{t('orderConfirmed')}</h1>
          <p className="text-sm text-gray-500 mb-6">
            {t('thankYouOrder', { id: placedGuestOrder.id })}
          </p>
          <div className="bg-gry rounded-xl p-4 text-sm space-y-1 mb-6">
            <p>{t('trackingId')}: <span className="font-semibold text-primary">{placedGuestOrder.trackingNumber}</span></p>
            <p>{t('total')}: <span className="font-bold">{formatPrice(placedGuestOrder.total)}</span></p>
          </div>
          {placedGuestOrder.payment !== 'cod' && (
            <p className="text-xs text-amber-700 mb-6">
              {t('paymentPendingReference', { reference: placedGuestOrder.transactionId || '—' })}
            </p>
          )}
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/shop" className="btn-primary px-6 py-2.5 text-sm">
              {t('continueShopping')}
            </Link>
            <Link to="/login" className="btn-accent px-6 py-2.5 text-sm">
              {t('signInToTrack')}
            </Link>
          </div>
        </div>
      </Container>
    )
  }

  if (items.length === 0) {
    return (
      <Container className="py-20 text-center">
        <h1 className="font-pop text-2xl font-bold mb-4">{t('nothingToCheckout')}</h1>
        <p className="font-pop text-gray-500 mb-8">{t('addBeforeCheckout')}</p>
        <Link to="/shop" className="inline-block bg-primary text-white px-8 py-3 rounded-full font-pop text-sm font-semibold hover:bg-primary-dark transition-colors">
          {t('goToShop')}
        </Link>
      </Container>
    )
  }

  const applySavedAddress = (addr) => {
    const parts = (addr.fullName || '').trim().split(/\s+/)
    setForm((prev) => ({
      ...prev,
      firstName: parts[0] || prev.firstName,
      lastName: parts.slice(1).join(' ') || prev.lastName,
      phone: addr.phone || prev.phone,
      address: addr.address || '',
      city: addr.city || '',
      area: addr.area || '',
    }))
    setErrors({})
  }

  const handleApplyCoupon = () => {
    const res = validateCouponCode(couponInput, total, coupons)
    if (!res.valid) {
      toast.error(
        res.errorKey
          ? t(res.errorKey, res.minOrder !== undefined ? { amount: formatPrice(res.minOrder) } : undefined)
          : res.message
      )
      return
    }
    setAppliedCoupon(res.coupon)
    toast.success(t('couponAppliedMsg', { code: res.coupon.code, discount: formatPrice(res.discount) }))
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: '' }))
    if (name === 'payment' && value !== 'cod') {
      setPaymentDialogError('')
      setPaymentDialogOpen(true)
    }
  }

  const validate = () => {
    const next = {}
    if (!form.firstName.trim()) next.firstName = t('errFirstName')
    if (!form.lastName.trim()) next.lastName = t('errLastName')
    if (!form.email.trim()) next.email = t('errEmailRequired')
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = t('errEmailValid')
    if (!form.phone.trim()) next.phone = t('errPhoneRequired')
    else if (!/^(\+?880|0)1[3-9]\d{8}$/.test(form.phone.replace(/\s|-/g, ''))) next.phone = t('errPhoneValid')
    if (!form.address.trim()) next.address = t('errAddressRequired')
    if (!form.city.trim()) next.city = t('errCityRequired')
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (isSubmitting) return
    if (!validate()) {
      toast.error(t('errFixFields'))
      return
    }
    const orderId = `ORD-${crypto.randomUUID()}`
    const trackingNumber = `SF-BD-${Math.floor(100000 + Math.random() * 900000)}`
    // Cart entries contain the full product record. Some dashboard-uploaded
    // images are base64 data URLs, which can make a checkout request enormous.
    // Orders only need a compact product snapshot for the customer and admin.
    const orderItems = items.map((item) => ({
      id: item.id,
      name: item.name || '',
      nameBn: item.nameBn || '',
      brand: item.brand || '',
      price: Number(item.price || 0),
      qty: Number(item.qty || 1),
      image: typeof item.image === 'string' && !item.image.startsWith('data:') ? item.image : '',
    }))
    const order = {
      id: orderId,
      userId: user?.id || null,
      customerName: `${form.firstName} ${form.lastName}`.trim(),
      customerEmail: form.email.trim().toLowerCase(),
      createdAt: new Date().toISOString(),
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: 'Pending',
      trackingNumber,
      items: orderItems,
      subtotal: total,
      discount,
      couponCode: appliedCoupon?.code || '',
      shippingFee: shipping,
      total: grandTotal,
      payment: selectedPayment,
      transactionId: paymentReference.trim() || undefined,
      paymentSender: paymentSender.trim() || undefined,
      paymentStatus: 'Pending',
      shipping: { ...form, paymentSender: paymentSender.trim() },
      timeline: [
        {
          status: 'Pending',
          date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
          note: 'Order placed and awaiting confirmation.',
        },
      ],
    }

    setIsSubmitting(true)
    try {
      await submitStoreOrder(order)
    } catch (error) {
      toast.error(error instanceof Error ? `Order could not be saved. Please try again. ${error.message}` : 'Order could not be saved. Please try again.')
      setIsSubmitting(false)
      return
    }
    dispatch(addOrder(order))
    dispatch(decrementStockAfterOrder(items))
    if (appliedCoupon?.code) {
      dispatch(incrementCouponUsage(appliedCoupon.code))
    }
    dispatch(clearCart())
    toast.success(t('orderPlacedSuccess'))

    if (user?.role === 'customer') {
      navigate(`/account/orders/${order.id}`)
    } else {
      setPlacedGuestOrder(order)
    }
    setIsSubmitting(false)
  }

  const fieldClass = (name) => `${errors[name] ? 'fromInput !border-red-400' : 'fromInput'}`

  return (
    <Container className="py-8 sm:py-12">
      <h1 className="font-pop text-2xl font-bold mb-6 sm:mb-8">{t('checkout')}</h1>

      {addresses.length > 0 && (
        <div className="mb-6 bg-gry rounded-xl p-4 font-pop">
          <p className="text-xs font-semibold text-gray-600 mb-2">{t('quickFillSavedAddr')}</p>
          <div className="flex flex-wrap gap-2">
            {addresses.map((addr) => (
              <button
                key={addr.id}
                type="button"
                onClick={() => applySavedAddress(addr)}
                className="px-3.5 py-1.5 rounded-full bg-white border border-gray-200 hover:border-primary text-xs font-semibold text-primary transition-colors"
              >
                {addr.label}: {addr.area ? `${addr.area}, ` : ''}{addr.city}
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-4">
          <h3 className="font-pop font-semibold text-lg">{t('shippingDetails')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <input name="firstName" value={form.firstName} placeholder={t('firstName')} onChange={handleChange} className={fieldClass('firstName')} />
              {errors.firstName && <p className="text-xs text-red-500 mt-1">{errors.firstName}</p>}
            </div>
            <div>
              <input name="lastName" value={form.lastName} placeholder={t('lastName')} onChange={handleChange} className={fieldClass('lastName')} />
              {errors.lastName && <p className="text-xs text-red-500 mt-1">{errors.lastName}</p>}
            </div>
          </div>
          <div>
            <input name="email" type="email" value={form.email} placeholder={t('email')} onChange={handleChange} className={fieldClass('email')} />
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
          </div>
          <div>
            <input name="phone" value={form.phone} placeholder={t('phonePlaceholderCheckout')} onChange={handleChange} className={fieldClass('phone')} />
            {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
          </div>
          <div>
            <input name="address" value={form.address} placeholder={t('streetAddress')} onChange={handleChange} className={fieldClass('address')} />
            {errors.address && <p className="text-xs text-red-500 mt-1">{errors.address}</p>}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <input name="city" value={form.city} placeholder={t('city')} onChange={handleChange} className={fieldClass('city')} />
              {errors.city && <p className="text-xs text-red-500 mt-1">{errors.city}</p>}
            </div>
            <input name="area" value={form.area} placeholder={t('areaOptional')} onChange={handleChange} className="fromInput" />
          </div>
          <textarea name="notes" value={form.notes} rows={3} placeholder={t('orderNotesOptional')} onChange={handleChange} className="fromInput resize-none" />

          <h3 className="font-pop font-semibold text-lg pt-4">{t('paymentMethod')}</h3>
          <div className="space-y-3">
            {paymentMethods.map((method) => (
              <label
                key={method.id}
                className={`flex items-start gap-3 border rounded-xl p-3.5 cursor-pointer transition-colors ${
                  selectedPayment === method.id ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value={method.id}
                  checked={selectedPayment === method.id}
                  onChange={handleChange}
                  className="mt-1 accent-primary"
                />
                <span className="font-pop">
                  <span className="block text-sm font-semibold text-gray-800">{method.name}</span>
                  <span className="block text-xs text-gray-500">{method.note}</span>
                  {method.id !== 'cod' && <span className="block mt-1 text-[11px] text-primary">Tap to view payment details. You may also submit without them.</span>}
                </span>
              </label>
            ))}
          </div>
          {selectedPayment !== 'cod' && <p className="text-xs text-gray-500">Payment reference and sender account are optional. You can submit the order now and pay or share the details later.</p>}
        </div>

        <div className="w-full lg:w-96 shrink-0">
          <div className="border border-gray-200 rounded-xl p-6 bg-gry lg:sticky lg:top-4">
            <h3 className="font-pop font-bold text-lg mb-4">{t('orderSummary')}</h3>
            <div className="space-y-3 mb-4 max-h-64 overflow-y-auto pr-1">
              {items.map((item) => {
                const localized = getLocalizedProduct(item, language)
                return (
                  <div key={item.id} className="flex items-center gap-3 font-pop text-sm">
                    {resolveProductImage(item) && <img src={resolveProductImage(item)} alt={localized.name} className="w-11 h-11 object-contain bg-white rounded border border-gray-100" />}
                    <div className="flex-1 min-w-0">
                      <p className="line-clamp-1 text-gray-700">{localized.name}</p>
                      <p className="text-xs text-gray-400">{t('qtyShort')} {item.qty}</p>
                    </div>
                    <span className="shrink-0 font-medium">{formatPrice(item.price * item.qty)}</span>
                  </div>
                )
              })}
            </div>

            {/* Coupon Box */}
            <div className="mb-4 pt-3 border-t border-gray-200 font-pop">
              <label className="text-xs font-semibold text-gray-600 flex items-center gap-1.5 mb-2">
                <FaTag className="text-primary" /> {t('promoCode')}
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder={t('couponPlaceholder')}
                  className="fromInput bg-white text-xs uppercase font-mono"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 rounded-lg bg-primary text-white text-xs font-semibold shrink-0 hover:bg-primary-dark"
                >
                  {t('apply')}
                </button>
              </div>
              {appliedCoupon && (
                <div className="flex items-center justify-between text-xs text-emerald-700 mt-2">
                  <span>{t('applied')} <strong>{appliedCoupon.code}</strong></span>
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedCoupon(null)
                      setCouponInput('')
                    }}
                    className="text-red-500 hover:underline"
                  >
                    {t('remove')}
                  </button>
                </div>
              )}
            </div>

            <div className="border-t border-gray-300 pt-3 space-y-2 font-pop text-sm">
              <div className="flex justify-between">
                <span>{t('subtotal')}</span>
                <span>{formatPrice(total)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>{t('discount')}</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>{t('shipping')}</span>
                <span>{shipping === 0 ? t('free') : formatPrice(shipping)}</span>
              </div>
              <div className="flex justify-between font-bold text-base border-t border-gray-300 pt-3">
                <span>{t('total')}</span>
                <span className="text-primary">{formatPrice(grandTotal)}</span>
              </div>
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className="w-full bg-primary text-white py-3 rounded-full font-pop text-sm font-semibold mt-6 hover:bg-primary-dark transition-colors"
            >
              {isSubmitting
                ? (language === 'bn' ? 'অর্ডার পাঠানো হচ্ছে…' : 'Submitting order…')
                : t('placeOrder')}
            </button>
            <p className="text-xs text-gray-400 text-center mt-3">{t('secureCheckout')}</p>
          </div>
        </div>
      </form>
      {paymentDialogOpen && selectedPayment !== 'cod' && (() => {
        const method = paymentMethods.find((item) => item.id === selectedPayment)
        return (
          <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4" role="presentation">
            <section className="w-full max-w-md rounded-2xl bg-white p-5 sm:p-6 shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="payment-dialog-title">
              <h2 id="payment-dialog-title" className="font-pop text-lg font-bold text-gray-900">{method?.name} payment details</h2>
              <p className="mt-1 text-xs text-gray-500">Order total: {formatPrice(grandTotal)}. You may enter your payment details now or skip this step.</p>
              {method?.accountHint && <div className="mt-4 rounded-xl border border-primary/15 bg-primary/5 p-3.5 text-sm text-gray-800 whitespace-pre-line">{method.accountHint}</div>}
              <div className="mt-4 space-y-3">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-gray-700">Transaction ID / bank reference</span>
                  <input value={paymentReference} onChange={(event) => setPaymentReference(event.target.value)} maxLength={100} autoComplete="off" placeholder="Enter transaction/reference ID" className="fromInput" />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-gray-700">Number/account you paid from</span>
                  <input value={paymentSender} onChange={(event) => setPaymentSender(event.target.value)} maxLength={80} autoComplete="tel" placeholder="Your bKash/Nagad number or bank account name" className="fromInput" />
                </label>
                {paymentDialogError && <p className="text-xs text-red-600" role="alert">{paymentDialogError}</p>}
              </div>
              <div className="mt-5 flex flex-col-reverse sm:flex-row justify-end gap-2">
                <button type="button" onClick={() => { setPaymentReference(''); setPaymentSender(''); setPaymentDialogError(''); setPaymentDialogOpen(false) }} className="btn-secondary justify-center">Skip payment details</button>
                <button type="button" onClick={() => {
                  if (!paymentReference.trim() || !paymentSender.trim()) {
                    setPaymentDialogError('Enter both the transaction/reference ID and the account or number you paid from, or skip this step.')
                    return
                  }
                  setPaymentDialogError('')
                  setPaymentDialogOpen(false)
                }} className="btn-primary justify-center">Save payment details</button>
              </div>
            </section>
          </div>
        )
      })()}
    </Container>
  )
}

export default Checkout
