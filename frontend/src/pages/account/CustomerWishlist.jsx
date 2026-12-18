import React from 'react'
import { Link } from 'react-router'
import { useDispatch, useSelector } from 'react-redux'
import { removeFromWishlist, selectWishlistItems } from '../../slices/wishlistSlice'
import { addToCart } from '../../slices/cartSlice'
import { useFormatPrice } from '../../hooks/useFormatPrice'
import { useTranslation } from '../../hooks/useTranslation'
import { getLocalizedProduct } from '../../data/siteTranslationsBn'
import { resolveProductImage } from '../../utils/productImage'
import { EmptyState, SectionCard } from '../../components/dashboard/DashboardUI'
import { FaHeart, FaShoppingBag, FaTrash } from 'react-icons/fa'
import { toast } from 'react-toastify'

const CustomerWishlist = () => {
  const dispatch = useDispatch()
  const items = useSelector(selectWishlistItems)
  const formatPrice = useFormatPrice()
  const { t, language } = useTranslation()

  const handleMoveToCart = (product) => {
    if (product.inStock === false || product.stock === 0) {
      toast.error(t('outOfStockMsg'))
      return
    }
    const loc = getLocalizedProduct(product, language)
    dispatch(addToCart(product))
    dispatch(removeFromWishlist(product.id))
    toast.success(t('movedToCart', { name: loc.name }))
  }

  return (
    <SectionCard
      title={t('custWishlist')}
      subtitle={t('savedItemCount', { n: items.length })}
      action={
        <Link to="/shop" className="font-pop text-sm font-semibold text-primary hover:underline">
          {t('exploreMoreArrow')}
        </Link>
      }
    >
      {items.length === 0 ? (
        <EmptyState
          icon={FaHeart}
          title={t('yourWishlistEmpty')}
          description={t('custWishlistEmptyDesc')}
          action={
            <Link to="/shop" className="btn-primary px-6 py-2.5 text-sm">
              {t('browseProducts')}
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {items.map((product) => {
            const outOfStock = product.inStock === false || product.stock === 0
            const loc = getLocalizedProduct(product, language)
            return (
              <div
                key={product.id}
                className="border border-gray-200 rounded-xl p-4 flex flex-col justify-between hover:border-primary transition-colors bg-white"
              >
                <div>
                  <Link
                    to={`/product/${product.id}`}
                    className="h-36 bg-gry rounded-lg flex items-center justify-center p-3 mb-3 overflow-hidden"
                  >
                    {resolveProductImage(product) && <img
                      src={resolveProductImage(product)}
                      alt={loc.name}
                      className="max-h-full max-w-full object-contain"
                    />}
                  </Link>
                  <p className="font-pop text-[11px] uppercase text-gray-400">{product.brand}</p>
                  <Link
                    to={`/product/${product.id}`}
                    className="font-pop font-semibold text-sm text-gray-900 hover:text-primary line-clamp-2 mt-0.5"
                  >
                    {loc.name}
                  </Link>
                  <p className="font-pop font-bold text-base text-primary mt-2">
                    {formatPrice(product.price)}
                  </p>
                </div>

                <div className="flex items-center gap-2 mt-4 pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    disabled={outOfStock}
                    onClick={() => handleMoveToCart(product)}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-semibold font-pop transition-colors ${
                      outOfStock
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-primary text-white hover:bg-primary-dark'
                    }`}
                  >
                    <FaShoppingBag size={11} /> {outOfStock ? t('outOfStock') : t('moveToCart')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      dispatch(removeFromWishlist(product.id))
                      toast.info(t('removedFromWishlist'))
                    }}
                    aria-label={t('remove')}
                    className="w-9 h-9 rounded-full border border-red-200 text-red-500 hover:bg-red-50 flex items-center justify-center transition-colors"
                  >
                    <FaTrash size={12} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </SectionCard>
  )
}

export default CustomerWishlist
