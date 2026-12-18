import React from 'react'
import { Link, useNavigate } from 'react-router'

import { useDispatch, useSelector } from 'react-redux'
import { FaHeart, FaRegHeart, FaEye, FaShoppingBag, FaBoxOpen } from 'react-icons/fa'
import { addToCart } from '../slices/cartSlice'
import { toggleWishlist, selectIsInWishlist } from '../slices/wishlistSlice'
import { toast } from 'react-toastify'
import { useFormatPrice } from '../hooks/useFormatPrice'
import { useTranslation } from '../hooks/useTranslation'
import { resolveProductImage } from '../utils/productImage'
import { getProductBn } from '../data/productTranslationsCache'

const ProductCard = ({ product, onQuickView }) => {
  const dispatch = useDispatch()
  const formatPrice = useFormatPrice()
  const { t, language } = useTranslation()
  const isWishlisted = useSelector(selectIsInWishlist(product.id))

  const bnProduct = language === 'bn' ? getProductBn(product.id) : null
  const productName = language === 'bn' && bnProduct?.name ? bnProduct.name : product.name
  const productImage = resolveProductImage(product)

  const outOfStock = product.inStock === false || product.stock === 0
  const discountPercent = product.oldPrice && product.oldPrice > product.price
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0


  const navigate = useNavigate()

  const handleOrderNow = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (outOfStock) {
      toast.error(t('outOfStockMsg'))
      return
    }
    dispatch(addToCart(product))
    navigate('/checkout')
  }


  const handleWishlist = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (outOfStock && !isWishlisted) {
      toast.warning(t('outOfStockMsg'))
      return
    }
    dispatch(toggleWishlist(product))
    toast.info(isWishlisted ? t('wishlistRemoved') : t('wishlistAdded'))
  }

  const handleQuickView = (e) => {
    e.preventDefault()
    e.stopPropagation()
    onQuickView?.(product)
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl hover:border-primary hover:shadow-lg transition-all duration-300 relative group p-3 sm:p-4 flex flex-col justify-between h-full">
      <div>
        <div className="relative mb-3">
          {/* Badges */}
          <div className="absolute top-0 left-0 z-10 flex flex-col gap-1.5">
            {outOfStock ? (
              <span className="bg-gray-900 text-white text-[11px] font-medium px-2.5 py-1 rounded-md font-pop">{t('outOfStock')}</span>
            ) : (
              discountPercent > 0 && (
                <span className="bg-accent text-primary text-[11px] font-bold px-2.5 py-1 rounded-md font-pop">-{discountPercent}%</span>
              )
            )}
            {product.tags?.includes('New Arrival') && !outOfStock && (
              <span className="bg-primary text-white text-[11px] font-medium px-2.5 py-1 rounded-md font-pop">{t('newBadge')}</span>
            )}
          </div>

          {/* Hover actions */}
          <div className="absolute top-0 right-0 z-10 flex flex-col gap-2 translate-x-0 opacity-100 lg:translate-x-1 lg:opacity-0 lg:group-hover:translate-x-0 lg:group-hover:opacity-100 transition-all duration-300">
            <button
              type="button"
              onClick={handleWishlist}
              aria-label="Toggle wishlist"
              className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors shadow-sm ${
                isWishlisted ? 'text-red-500 border-red-200 bg-red-50' : 'text-gray-600 border-gray-200 bg-white hover:bg-primary hover:text-white hover:border-primary'
              }`}
            >
              {isWishlisted ? <FaHeart size={13} /> : <FaRegHeart size={13} />}
            </button>
            {onQuickView && (
              <button
                type="button"
                onClick={handleQuickView}
                aria-label="Quick view"
                className="w-9 h-9 rounded-full flex items-center justify-center border border-gray-200 bg-white text-gray-600 hover:bg-primary hover:text-white hover:border-primary transition-colors shadow-sm"
              >
                <FaEye size={13} />
              </button>
            )}
          </div>

          {/* Image */}
          <Link to={`/product/${product.id}`} className="block h-40 sm:h-48 bg-gray-50 rounded-lg flex items-center justify-center p-2 overflow-hidden">
            {productImage ? <img
              src={productImage}
              alt={product.name}
              loading="lazy"
              className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
            /> : <div className="flex flex-col items-center justify-center gap-2 text-gray-300" aria-label="Product image unavailable">
              <FaBoxOpen size={28} />
              <span className="text-[10px] font-pop">FunGearBD</span>
            </div>}
          </Link>
        </div>

        <p className="font-pop text-[11px] uppercase tracking-wide text-gray-400 mb-1">{product.brand}</p>
        <Link to={`/product/${product.id}`}>
          <h3 className="font-pop text-sm sm:text-[15px] text-gray-800 hover:text-primary transition-colors line-clamp-2 mb-2 leading-snug">
            {productName}
          </h3>
        </Link>
      </div>

      <div className="flex flex-col gap-2 mt-2">
        <div className="flex items-end justify-between gap-2">
          <div className="font-pop leading-tight">
            <span className="font-bold text-base sm:text-lg text-primary">{formatPrice(product.price)}</span>
            {discountPercent > 0 && (
              <span className="block text-xs text-gray-400 line-through">{formatPrice(product.oldPrice)}</span>
            )}
          </div>
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); if (!outOfStock) { dispatch(addToCart(product)); toast.success(t('addedToCartMsg', { q: 1, name: productName })); } else { toast.error(t('outOfStockMsg')); } }}
            disabled={outOfStock}
            aria-label="Add to cart"
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors border shrink-0 ${
              outOfStock
                ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-gray-100 border-gray-200 text-primary hover:bg-[#FFC928] hover:border-[#FFC928]'
            }`}
          >
            <FaShoppingBag size={14} />
          </button>
        </div>

        {/* Full-width Order Now button */}
        <button
          type="button"
          onClick={handleOrderNow}
          disabled={outOfStock}
          aria-disabled={outOfStock}
          title={outOfStock ? t('outOfStockMsg') : t('orderNow')}
          className={`w-full py-2.5 rounded-lg flex items-center justify-center gap-2 font-pop font-semibold text-sm transition-all duration-200 active:scale-95 ${
            outOfStock
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : 'bg-[#FFC928] text-[#10265B] hover:bg-[#e6b600] shadow-sm hover:shadow-md'
          }`}
        >
          <FaShoppingBag size={14} />
          {t('orderNow')}
        </button>
      </div>
    </div>
  )
}

export default ProductCard
