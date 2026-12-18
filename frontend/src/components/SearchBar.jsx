import React, { useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useSelector } from 'react-redux'
import Container from './layout/Container'
import Logo from './Logo'
import { FaSearch, FaRegHeart, FaUser } from 'react-icons/fa'
import { FaBagShopping } from 'react-icons/fa6'
import { selectCartCount, selectCartTotal } from '../slices/cartSlice'
import { selectWishlistCount } from '../slices/wishlistSlice'
import { selectAllProducts } from '../slices/productSlice'
import { selectIsAuthenticated, selectUser } from '../slices/authSlice'
import { searchProducts } from '../data/products'
import { useFormatPrice } from '../hooks/useFormatPrice'
import { useOutsideClick } from '../hooks/useOutsideClick'
import useLanguage from '../context/LanguageContext'
import { useTranslation } from '../hooks/useTranslation'
import { getLocalizedProduct } from '../data/siteTranslationsBn'

const SearchBar = () => {
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const navigate = useNavigate()
  const boxRef = useRef(null)
  const formatPrice = useFormatPrice()

  const user = useSelector(selectUser)
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const cartCount = useSelector(selectCartCount)
  const cartTotal = useSelector(selectCartTotal)
  const wishlistCount = useSelector(selectWishlistCount)
  const allProducts = useSelector(selectAllProducts)

  useOutsideClick(boxRef, () => setFocused(false), focused)

  const { language, toggleLanguage } = useLanguage()
  const { t } = useTranslation()

  const suggestions = useMemo(() => {
    if (!query.trim()) return []
    return searchProducts(query, allProducts).slice(0, 6)
  }, [query, allProducts])

  const handleSearch = (e) => {
    e.preventDefault()
    if (query.trim()) {
      navigate(`/shop?search=${encodeURIComponent(query.trim())}`)
      setFocused(false)
    }
  }

  const goToProduct = (id) => {
    navigate(`/product/${id}`)
    setQuery('')
    setFocused(false)
  }

  const handleLogoClick = () => {
    setQuery('')
    setFocused(false)
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
  }

  const showSuggestions = focused && query.trim().length > 0

  return (
    <div className="bg-white">
      <Container>
        <div className="flex flex-col md:flex-row justify-between items-center gap-3 md:gap-4 py-3.5 md:py-5">
          {/* Row 1 on mobile: Logo + Sign In/Sign Up + Language Toggle */}
          <div className="flex justify-between items-center gap-2 w-full md:w-auto">
            <Link
              to="/"
              onClick={handleLogoClick}
              className="relative group shrink-0 cursor-pointer inline-flex items-center [&_img]:h-7 sm:[&_img]:h-9 md:[&_img]:h-11"
              aria-label={`FunGearBD - ${t('goToHome')}`}
            >
              <Logo />
              {/* Tooltip */}
              <div
                role="tooltip"
                className="pointer-events-none absolute top-full left-1/2 -translate-x-1/2 pt-1.5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 ease-out z-50 transform group-hover:translate-y-0 translate-y-1"
              >
                <div className="relative bg-primary text-white text-[11px] font-pop font-medium px-2.5 py-1 rounded-md shadow-lg whitespace-nowrap border border-white/10 flex items-center">
                  <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-primary rotate-45 border-t border-l border-white/10" />
                  <span>{t('goToHome')}</span>
                </div>
              </div>
            </Link>

            <div className="flex md:hidden items-center gap-1.5 shrink-0">
              {isAuthenticated && user ? (
                <Link
                  to="/account"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gry text-primary font-pop text-[11px] font-semibold whitespace-nowrap"
                >
                  <FaUser className="text-[10px]" />
                  <span>{t('myAccount')}</span>
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="px-2.5 py-1 rounded-full bg-accent text-primary font-pop font-semibold text-[11px] hover:bg-accent-dark transition-colors whitespace-nowrap"
                  >
                    {t('signIn')}
                  </Link>
                  <Link
                    to="/registration"
                    className="px-2.5 py-1 rounded-full bg-accent text-primary font-pop font-semibold text-[11px] hover:bg-accent-dark transition-colors whitespace-nowrap"
                  >
                    {t('signUp')}
                  </Link>
                </>
              )}

              {/* Language Toggle — mobile */}
              <button
                type="button"
                onClick={toggleLanguage}
                className="px-2.5 py-1 rounded-full border-2 border-primary text-primary font-pop font-semibold text-[11px] hover:bg-primary hover:text-white transition-all duration-300 whitespace-nowrap"
                aria-label="Toggle language"
              >
                {language === 'en' ? 'বাংলা' : 'ENG'}
              </button>
            </div>
          </div>

          {/* Row 2 on mobile: compact Search + Wishlist & Cart */}
          <div className="flex items-center gap-2.5 w-full md:flex-1 md:max-w-[300px] lg:flex-none lg:w-auto lg:max-w-none">
            <div ref={boxRef} className="relative flex-1 min-w-0 lg:flex-none lg:w-[460px]">
              <form onSubmit={handleSearch} className="flex w-full">
                <div className="relative flex-1 min-w-0">
                  <FaSearch className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xs md:text-sm pointer-events-none" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => setFocused(true)}
                    placeholder={t('searchPlaceholder')}
                    aria-label={t('search')}
                    className="border border-gray-300 border-r-0 w-full h-9 md:h-12 pl-8 md:pl-11 pr-2.5 md:pr-3 placeholder:text-gray-400 font-pop text-xs md:text-sm rounded-l-full focus:outline-none focus:border-primary"
                  />
                </div>
                <button
                  type="submit"
                  className="font-pop font-semibold text-xs md:text-sm text-white px-3.5 md:px-7 h-9 md:h-12 bg-primary rounded-r-full hover:bg-primary-dark transition-colors shrink-0"
                >
                  {t('search')}
                </button>
              </form>

              {showSuggestions && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-xl shadow-2xl z-50 overflow-hidden">
                  {suggestions.length === 0 ? (
                    <p className="px-4 py-5 text-sm text-gray-500 font-pop">{t('noProductsMatch', { q: query })}</p>
                  ) : (
                    <ul className="max-h-96 overflow-y-auto">
                      {suggestions.map((p) => {
                        const localized = getLocalizedProduct(p, language)
                        return (
                          <li key={p.id}>
                            <button
                              type="button"
                              onMouseDown={() => goToProduct(p.id)}
                              className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gry text-left transition-colors"
                            >
                              <span className="w-11 h-11 rounded-md bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0 overflow-hidden">
                                {p.image && <img src={p.image} alt={localized.name} className="max-h-full max-w-full object-contain" loading="lazy" />}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block text-sm text-gray-800 line-clamp-1 font-pop">{localized.name}</span>
                                <span className="block text-xs text-gray-400">{p.brand}</span>
                              </span>
                              <span className="text-sm font-semibold text-primary shrink-0">{formatPrice(p.price)}</span>
                            </button>
                          </li>
                        )
                      })}
                      <li className="border-t border-gray-100">
                        <button
                          type="button"
                          onMouseDown={handleSearch}
                          className="w-full text-center text-sm font-semibold text-primary py-3 hover:bg-gry transition-colors font-pop"
                        >
                          {t('viewAllResultsFor', { q: query })}
                        </button>
                      </li>
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* Mobile Wishlist & Cart beside search bar */}
            <div className="flex md:hidden items-center gap-2.5 shrink-0">
              <Link to="/wishlist" className="relative p-1" aria-label={t('wishlist')}>
                <FaRegHeart className="text-xl text-gray-700" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-accent text-primary text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>
              <Link to="/cart" className="relative p-1" aria-label={t('cart')}>
                <FaBagShopping className="text-xl text-gray-800" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-accent text-primary text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>
            </div>
          </div>

          {/* Desktop & Tablet actions */}
          <div className="hidden md:flex gap-2.5 lg:gap-4 items-center shrink-0">
            {/* Customer Account Authentication */}
            <div className="flex items-center gap-2 lg:gap-2.5">
              {isAuthenticated && user ? (
                <Link
                  to="/account"
                  className="inline-flex items-center gap-2 lg:gap-2.5 px-3 py-1.5 lg:px-3.5 lg:py-2 rounded-full bg-gry hover:bg-primary hover:text-white text-gray-900 transition-all group whitespace-nowrap"
                >
                  <span className="w-6 h-6 lg:w-7 lg:h-7 rounded-full bg-primary text-accent group-hover:bg-accent group-hover:text-primary flex items-center justify-center text-xs font-bold font-pop">
                    {(user.name || user.email || 'U').slice(0, 1).toUpperCase()}
                  </span>
                  <span className="font-pop text-xs lg:text-sm font-semibold">{t('myAccount')}</span>
                </Link>
              ) : (
                <div className="flex items-center gap-1.5 lg:gap-2 font-pop text-xs lg:text-sm">
                  <Link
                    to="/login"
                    className="px-3 py-1.5 lg:px-4 lg:py-2 rounded-full bg-accent text-primary font-semibold hover:bg-accent-dark transition-all duration-300 hover:scale-103 whitespace-nowrap"
                  >
                    {t('signIn')}
                  </Link>
                  <Link
                    to="/registration"
                    className="px-3 py-1.5 lg:px-4 lg:py-2 rounded-full bg-accent text-primary font-semibold hover:bg-accent-dark transition-all duration-300 hover:scale-103 whitespace-nowrap"
                  >
                    {t('signUp')}
                  </Link>
                </div>
              )}
            </div>

            {/* Language Toggle — always visible on tablet & desktop */}
            <button
              type="button"
              onClick={toggleLanguage}
              className="px-3 py-1.5 lg:px-4 lg:py-2 rounded-full border-2 border-primary text-primary font-pop font-semibold text-xs lg:text-sm hover:bg-primary hover:text-white transition-all duration-300 whitespace-nowrap lg:min-w-[74px] text-center cursor-pointer"
              aria-label="Toggle language"
            >
              {language === 'en' ? 'বাংলা' : 'ENG'}
            </button>

            {/* Wishlist */}
            <Link
              to="/wishlist"
              className="relative pr-3 lg:pr-5 border-r border-gray-200"
              aria-label={t('wishlist')}
            >
              <FaRegHeart className="text-xl lg:text-2xl text-gray-700 hover:text-primary transition-colors" />
              {wishlistCount > 0 && (
                <span className="absolute -top-2 right-1.5 lg:right-2 bg-accent text-primary text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              to="/cart"
              className="flex gap-2.5 lg:gap-3 items-center hover:opacity-90"
              aria-label={t('shoppingCart')}
            >
              <div className="relative">
                <FaBagShopping className="text-xl lg:text-2xl text-gray-800" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-accent text-primary text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </div>

              <div className="hidden lg:block font-pop">
                <span className="text-xs text-gray-500 block leading-none mb-1">
                  {t('cartTotalLabel')}
                </span>
                <span className="text-sm font-bold text-gray-900">
                  {formatPrice(cartTotal)}
                </span>
              </div>
            </Link>
          </div>
        </div>
      </Container>
    </div>
  )
}

export default SearchBar
