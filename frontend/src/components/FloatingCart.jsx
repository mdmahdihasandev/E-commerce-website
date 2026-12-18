import React from 'react'
import { Link } from 'react-router'
import { useSelector } from 'react-redux'
import { FaBagShopping } from 'react-icons/fa6'
import { selectCartCount } from '../slices/cartSlice'
import { useTranslation } from '../hooks/useTranslation'

const FloatingCart = () => {
  const cartCount = useSelector(selectCartCount)
  const { t } = useTranslation()

  return (
    <Link
      to="/cart"
      aria-label={t('viewCart')}
      className="group hidden lg:flex fixed right-4 top-1/2 -translate-y-1/2 sm:right-6 z-40 flex-col items-center
                 bg-primary text-white rounded-2xl shadow-lg shadow-primary/30
                 min-w-[64px] px-3.5 py-3 transition-all duration-300 hover:bg-primary-dark"
    >
      <span className="relative">
        <FaBagShopping className="text-xl" />
        {cartCount > 0 && (
          <span className="absolute -top-2 -right-2 bg-accent text-primary text-[10px] font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1">
            {cartCount}
          </span>
        )}
      </span>
      <span className="text-[11px] font-semibold font-pop mt-2 whitespace-nowrap">
        {cartCount} {cartCount === 1 ? t('itemSingular') : t('itemPlural')}
      </span>
    </Link>
  )
}

export default FloatingCart
