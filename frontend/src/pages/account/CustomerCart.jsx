import React from 'react'
import { Link } from 'react-router'
import { useDispatch, useSelector } from 'react-redux'
import { removeFromCart, updateQty, clearCart, selectCartItems, selectCartTotal } from '../../slices/cartSlice'
import { selectSiteSettings } from '../../slices/storeDataSlice'
import { useFormatPrice } from '../../hooks/useFormatPrice'
import { useTranslation } from '../../hooks/useTranslation'
import { getLocalizedProduct } from '../../data/siteTranslationsBn'
import { resolveProductImage } from '../../utils/productImage'
import { EmptyState, SectionCard } from '../../components/dashboard/DashboardUI'
import { FaMinus, FaPlus, FaShoppingCart, FaTrash } from 'react-icons/fa'
import { toast } from 'react-toastify'

const CustomerCart = () => {
  const dispatch = useDispatch()
  const items = useSelector(selectCartItems)
  const subtotal = useSelector(selectCartTotal)
  const settings = useSelector(selectSiteSettings)
  const formatPrice = useFormatPrice()
  const { t, language } = useTranslation()

  const freeThreshold = Number(settings?.freeShippingThreshold ?? 3000)
  const flatRate = Number(settings?.flatShippingRate ?? 80)
  const shipping = subtotal >= freeThreshold || subtotal === 0 ? 0 : flatRate
  const grandTotal = subtotal + shipping

  return (
    <SectionCard
      title={t('custCart')}
      subtitle={t('itemsReadyCheckout', { n: items.reduce((s, i) => s + i.qty, 0) })}
      action={
        items.length > 0 && (
          <button
            type="button"
            onClick={() => {
              dispatch(clearCart())
              toast.info(t('cartCleared'))
            }}
            className="text-xs font-pop font-semibold text-red-500 hover:underline"
          >
            {t('clearCart')}
          </button>
        )
      }
    >
      {items.length === 0 ? (
        <EmptyState
          icon={FaShoppingCart}
          title={t('yourShoppingCartEmpty')}
          description={t('addFromShopHint')}
          action={
            <Link to="/shop" className="btn-primary px-6 py-2.5 text-sm">
              {t('goToShop')}
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6">
          <div className="space-y-3">
            {items.map((item) => {
              const loc = getLocalizedProduct(item, language)
              return (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-gray-200"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {resolveProductImage(item) && <img
                      src={resolveProductImage(item)}
                      alt={loc.name}
                      className="w-16 h-16 object-contain bg-gry rounded-lg p-1.5 shrink-0"
                    />}
                    <div className="min-w-0">
                      <Link
                        to={`/product/${item.id}`}
                        className="font-pop font-semibold text-sm text-gray-900 hover:text-primary line-clamp-2"
                      >
                        {loc.name}
                      </Link>
                      <p className="font-pop text-xs text-gray-500 mt-0.5">{t('eachPrice', { price: formatPrice(item.price) })}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                    <div className="flex items-center border border-gray-300 rounded-full">
                      <button
                        type="button"
                        onClick={() => dispatch(updateQty({ id: item.id, qty: item.qty - 1 }))}
                        className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-primary"
                        aria-label="-"
                      >
                        <FaMinus size={10} />
                      </button>
                      <span className="px-2.5 text-xs font-bold font-pop">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => dispatch(updateQty({ id: item.id, qty: item.qty + 1 }))}
                        className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-primary"
                        aria-label="+"
                      >
                        <FaPlus size={10} />
                      </button>
                    </div>

                    <span className="font-pop font-bold text-sm text-primary min-w-[75px] text-right">
                      {formatPrice(item.price * item.qty)}
                    </span>

                    <button
                      type="button"
                      onClick={() => dispatch(removeFromCart(item.id))}
                      className="text-red-500 hover:text-red-600 p-1.5"
                      aria-label={t('remove')}
                    >
                      <FaTrash size={13} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="bg-gry rounded-2xl p-5 h-fit font-pop">
            <h3 className="font-bold text-base text-gray-900 mb-4">{t('cartSummary')}</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>{t('subtotal')}</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>{t('shipping')}</span>
                <span>{shipping === 0 ? t('free') : formatPrice(shipping)}</span>
              </div>
              <div className="flex justify-between font-bold text-base text-gray-900 border-t border-gray-300 pt-3">
                <span>{t('total')}</span>
                <span className="text-primary">{formatPrice(grandTotal)}</span>
              </div>
            </div>
            {shipping > 0 && (
              <p className="text-xs text-gray-500 mt-3">
                {t('addForFreeDelivery', { amount: formatPrice(freeThreshold - subtotal) })}
              </p>
            )}
            <Link to="/checkout" className="btn-primary w-full py-3 text-sm mt-5">
              {t('proceedToCheckout')}
            </Link>
          </div>
        </div>
      )}
    </SectionCard>
  )
}

export default CustomerCart
