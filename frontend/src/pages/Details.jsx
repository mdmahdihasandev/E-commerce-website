import React, { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, Navigate } from 'react-router'
import { useDispatch, useSelector } from 'react-redux'
import Container from '../components/layout/Container'
import ProductCard from '../components/ProductCard'
import { getProductById, getCategoryName, getProductReviews } from '../data/products'
import { selectAllProducts, selectProductStatus } from '../slices/productSlice'
import { addToCart } from '../slices/cartSlice'
import { toggleWishlist, selectIsInWishlist } from '../slices/wishlistSlice'
import { selectUser } from '../slices/authSlice'
import { addQuestion, addReview, selectQuestions, selectReviews } from '../slices/storeDataSlice'
import { submitStoreQuestion, submitStoreReview } from '../services/supabaseStorefront'
import { isSupabaseCatalogConfigured } from '../services/supabaseProducts'
import { useFormatPrice } from '../hooks/useFormatPrice'
import { useSEO } from '../hooks/useSEO'
import { useTranslation } from '../hooks/useTranslation'
import { resolveProductImage } from '../utils/productImage'
import { getProductBn } from '../data/productTranslationsCache'
import { getLocalizedCategoryName, SPEC_KEY_BN } from '../data/siteTranslationsBn'
import { site, whatsappLink } from '../config/site'
import { toast } from 'react-toastify'
import {
  FaStar, FaRegStar, FaHeart, FaRegHeart, FaShoppingBag, FaTruck,
  FaShieldAlt, FaMinus, FaPlus, FaCheck, FaCheckCircle,
  FaPhoneAlt, FaCertificate, FaBolt, FaAward,
} from 'react-icons/fa'
import { FiZoomIn } from 'react-icons/fi'
import { BsWhatsapp } from 'react-icons/bs'

const PACK_OPTIONS = [1, 2, 3, 4, 5]

const Stars = ({ value = 0, size = 14, className = '' }) => (
  <span className={`inline-flex items-center gap-0.5 text-amber-400 ${className}`} aria-label={`${value} out of 5 stars`}>
    {[...Array(5)].map((_, i) =>
      i < Math.round(value)
        ? <FaStar key={i} size={size} />
        : <FaRegStar key={i} size={size} className="text-gray-300" />
    )}
  </span>
)

const Details = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const allProducts = useSelector(selectAllProducts)
  const productStatus = useSelector(selectProductStatus)
  const product = useMemo(() => getProductById(id, allProducts), [id, allProducts])
  const dispatch = useDispatch()
  const formatPrice = useFormatPrice()
  const { t, language } = useTranslation()
  const isWishlisted = useSelector(selectIsInWishlist(Number(id)))

  const [qty, setQty] = useState(1)
  const [activeImage, setActiveImage] = useState(0)
  const [zoom, setZoom] = useState({ active: false, x: 50, y: 50 })
  const [activeTab, setActiveTab] = useState('description')
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', body: '' })
  const [showQuestionForm, setShowQuestionForm] = useState(false)
  const [questionForm, setQuestionForm] = useState({ name: '', question: '' })

  const user = useSelector(selectUser)
  const allReviews = useSelector(selectReviews)
  const allQuestions = useSelector(selectQuestions)
  const reviews = useMemo(() => {
    const storeReviews = allReviews.filter(
      (r) => Number(r.productId) === Number(product?.id) && r.status === 'approved'
    )
    const mapped = storeReviews.map((r) => ({
      name: r.customerName || t('verifiedBuyer'),
      rating: r.rating,
      title: r.title,
      body: r.body,
      date: r.createdAt
        ? new Date(r.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
        : 'Recent',
    }))
    return isSupabaseCatalogConfigured ? mapped : [...mapped, ...getProductReviews(product)]
  }, [product, allReviews, t])

  const productQuestions = useMemo(
    () => allQuestions.filter((q) => Number(q.productId) === Number(product?.id)),
    [allQuestions, product?.id]
  )

  useSEO({
    title: product ? product.name : 'Product',
    description: product?.description,
    image: product?.image,
  })

  if (!product) {
    if (productStatus === 'idle' || productStatus === 'loading') {
      return (
        <Container className="py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="skeleton aspect-square rounded-2xl" />
            <div className="space-y-4">
              <div className="skeleton h-8 w-3/4" />
              <div className="skeleton h-6 w-1/3" />
              <div className="skeleton h-24 w-full rounded-2xl" />
              <div className="skeleton h-12 w-full rounded-2xl" />
            </div>
          </div>
        </Container>
      )
    }
    return <Navigate to="/shop" replace />
  }

  const outOfStock = product.inStock === false || product.stock === 0
  const images = (product.images?.length ? product.images : [resolveProductImage(product)]).filter(Boolean)
  const discountPercent = product.oldPrice && product.oldPrice > product.price
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0
  const totalPrice = Number(product.price) * qty
  const related = allProducts
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4)

  const ratingAvg = reviews.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : product.rating || 0

  const bnProduct = language === 'bn' ? getProductBn(product.id) : null
  const productName = language === 'bn' && bnProduct?.name ? bnProduct.name : product.name
  const productDescription = language === 'bn' && bnProduct?.description ? bnProduct.description : product.description
  const categoryLabel = getLocalizedCategoryName(product.category, getCategoryName(product.category), language)

  const handleAddToCart = () => {
    if (outOfStock) {
      toast.error(t('outOfStockMsg'))
      return
    }
    for (let i = 0; i < qty; i++) dispatch(addToCart(product))
    toast.success(t('addedToCartMsg', { q: qty, name: productName }))
  }

  const handleBuyNow = () => {
    if (outOfStock) {
      toast.error(t('outOfStockMsg'))
      return
    }
    for (let i = 0; i < qty; i++) dispatch(addToCart(product))
    navigate('/checkout', { replace: true })
  }

  const handleWishlist = () => {
    dispatch(toggleWishlist(product))
    toast.info(isWishlisted ? t('wishlistRemoved') : t('wishlistAdded'))
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    if (!reviewForm.body.trim()) {
      toast.error(t('reviewEmptyError'))
      return
    }
    const review = {
        productId: product.id,
        productName: product.name,
        customerName: user?.name || t('guestShopper'),
        customerEmail: user?.email || '',
        rating: reviewForm.rating,
        title: reviewForm.title.trim() || t('verifiedReview'),
        body: reviewForm.body.trim(),
        status: 'approved',
      }
    try {
      await submitStoreReview(review)
      dispatch(addReview(review))
    } catch (error) {
      toast.error(error instanceof Error ? `Could not submit review. ${error.message}` : 'Could not submit review.')
      return
    }
    setReviewForm({ rating: 5, title: '', body: '' })
    toast.success('Review submitted for approval.')
  }

  const handleQuestionSubmit = async (e) => {
    e.preventDefault()
    if (!questionForm.question.trim()) {
      toast.error(t('questionEmptyError'))
      return
    }
    const question = {
        productId: product.id,
        productName: product.name,
        customerName: questionForm.name.trim() || user?.name || t('guestShopper'),
        customerEmail: user?.email || '',
        question: questionForm.question.trim(),
      }
    try {
      await submitStoreQuestion(question)
      dispatch(addQuestion(question))
    } catch (error) {
      toast.error(error instanceof Error ? `Could not submit question. ${error.message}` : 'Could not submit question.')
      return
    }
    setQuestionForm({ name: '', question: '' })
    setShowQuestionForm(false)
    toast.success(t('questionSubmittedMsg'))
  }

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setZoom({ active: true, x, y })
  }

  return (
    <>
      <Container className="py-6 sm:py-8">
        {/* Breadcrumb */}
        <nav className="font-pop text-xs sm:text-sm text-gray-500 mb-6 flex items-center flex-wrap gap-1.5">
          <Link to="/" className="hover:text-primary">{t('home')}</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-primary">{t('shop')}</Link>
          <span>/</span>
          <Link to={`/shop?category=${product.category}`} className="hover:text-primary">{categoryLabel}</Link>
          <span>/</span>
          <span className="text-gray-800 line-clamp-1">{productName}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* ===================== LEFT: Product Gallery ===================== */}
          <div>
            <div
              className="relative bg-gry rounded-2xl border border-gray-100 overflow-hidden cursor-zoom-in"
              onMouseEnter={() => setZoom((z) => ({ ...z, active: true }))}
              onMouseLeave={() => setZoom((z) => ({ ...z, active: false }))}
              onMouseMove={handleMouseMove}
            >
              {discountPercent > 0 && !outOfStock && (
                <span className="absolute top-4 left-4 z-20 bg-primary text-white text-xs font-bold px-3 py-1.5 rounded-md font-pop">
                  -{discountPercent}%
                </span>
              )}
              {outOfStock && (
                <span className="absolute top-4 left-4 z-20 bg-gray-900 text-white text-xs font-bold px-3 py-1.5 rounded-md font-pop">
                  {t('outOfStock')}
                </span>
              )}
              <div className="aspect-square flex items-center justify-center p-8 sm:p-12 overflow-hidden">
                {images[activeImage] ? <img
                  src={images[activeImage]}
                  alt={productName}
                  className="max-h-full max-w-full object-contain transition-transform duration-200 ease-out"
                  style={{
                    transform: zoom.active ? 'scale(2)' : 'scale(1)',
                    transformOrigin: `${zoom.x}% ${zoom.y}%`,
                  }}
                /> : <div className="flex flex-col items-center justify-center gap-3 text-gray-300" aria-label="Product image unavailable">
                  <span className="text-6xl">◈</span>
                  <span className="font-pop text-xs">FunGearBD</span>
                </div>}
              </div>
              <span className="absolute bottom-4 right-4 z-20 inline-flex items-center gap-1.5 bg-white/90 text-gray-600 text-[11px] font-pop px-2.5 py-1 rounded-full shadow-sm">
                <FiZoomIn size={12} /> {t('hoverToZoom')}
              </span>
            </div>

            {/* Thumbnails */}
            <div className="flex items-center gap-3 mt-4 overflow-x-auto no-scrollbar">
              {images.map((src, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  aria-label={`View image ${i + 1}`}
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl border-2 bg-gry flex items-center justify-center p-2 transition-colors shrink-0 ${
                    activeImage === i ? 'border-primary' : 'border-transparent hover:border-gray-300'
                  }`}
                >
                  <img src={src} alt={`${productName} thumbnail ${i + 1}`} className="max-h-full max-w-full object-contain" />
                </button>
              ))}
            </div>
          </div>

          {/* ===================== RIGHT: Product Info ===================== */}
          <div className="font-pop">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-snug mb-3">
              {productName}
            </h1>

            {/* Ratings + Stock */}
            <div className="flex items-center gap-3 mb-5 flex-wrap">
              <Stars value={ratingAvg} />
              <button
                type="button"
                onClick={() => {
                  setActiveTab('reviews')
                  document.getElementById('product-details-tabs')?.scrollIntoView({ behavior: 'smooth' })
                }}
                className="text-sm text-gray-500 hover:text-primary transition-colors cursor-pointer"
              >
                {reviews.length > 1 ? t('reviewCountPlural', { n: reviews.length }) : t('reviewCountText', { n: reviews.length })}
              </button>
              <span className="text-gray-300">|</span>
              {outOfStock ? (
                <span className="text-sm font-medium text-red-500">{t('outOfStock')}</span>
              ) : (
                <span className="text-sm font-semibold text-green-600 inline-flex items-center gap-1.5">
                  <FaCheck size={12} /> {t('inStock')} ({product.stock})
                </span>
              )}
            </div>

            {/* Price Card */}
            <div className="bg-gry rounded-2xl p-4 sm:p-5 mb-5 border border-gray-100">
              <div className="flex items-end flex-wrap gap-3">
                <span className="text-3xl sm:text-4xl font-extrabold text-primary">
                  {formatPrice(product.price)}
                </span>
                {discountPercent > 0 && (
                  <>
                    <span className="text-lg text-gray-400 line-through font-semibold">
                      {formatPrice(product.oldPrice)}
                    </span>
                    <span className="inline-flex items-center gap-1 bg-primary text-accent text-xs font-bold px-3 py-1 rounded-full">
                      {t('savePercent', { p: discountPercent })}
                    </span>
                  </>
                )}
              </div>
              {discountPercent > 0 && (
                <p className="text-xs text-gray-500 mt-2">
                  {t('youSave', { a: formatPrice(Number(product.oldPrice) - Number(product.price)) })}
                </p>
              )}
            </div>

            <p className="text-gray-600 text-sm leading-relaxed mb-5">{productDescription}</p>

            {/* Size / Pack Selector */}
            <div className="mb-5">
              <p className="text-sm font-semibold text-gray-800 mb-2">{t('size')}</p>
              <div className="flex flex-wrap gap-2">
                {PACK_OPTIONS.map((pack) => (
                  <button
                    key={pack}
                    type="button"
                    onClick={() => setQty(pack)}
                    className={`px-4 py-2 rounded-xl border-2 text-sm font-semibold transition-all ${
                      qty === pack
                        ? 'border-primary bg-accent text-primary'
                        : 'border-gray-200 bg-white text-gray-700 hover:border-primary/40'
                    }`}
                  >
                    {pack} {t('pcs')}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity + Total */}
            <div className="flex items-center justify-between gap-4 mb-5 flex-wrap">
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-gray-700">{t('quantity')}:</span>
                <div className="flex items-center border border-gray-300 rounded-full overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={outOfStock}
                    aria-label="Decrease quantity"
                    className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent"
                  >
                    <FaMinus size={11} />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}
                    disabled={outOfStock}
                    aria-label="Increase quantity"
                    className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent"
                  >
                    <FaPlus size={11} />
                  </button>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">{t('total')}</p>
                <p className="text-2xl font-extrabold text-primary">{formatPrice(totalPrice)}</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mb-4">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={outOfStock}
                className="flex-1 min-w-[150px] flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-accent text-primary font-bold text-base shadow-sm hover:bg-accent-dark transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]"
              >
                <FaShoppingBag size={16} /> {t('addToCart')}
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={outOfStock}
                className="flex-1 min-w-[150px] flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-green-600 text-white font-bold text-base shadow-sm hover:bg-green-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]"
              >
                <FaShieldAlt size={16} /> {t('buyNow')}
              </button>
              <button
                type="button"
                onClick={handleWishlist}
                aria-label="Toggle wishlist"
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center transition-colors shrink-0 ${
                  isWishlisted
                    ? 'border-red-500 text-red-500 bg-red-50'
                    : 'border-gray-300 text-gray-500 hover:border-primary hover:text-primary'
                }`}
              >
                {isWishlisted ? <FaHeart size={18} /> : <FaRegHeart size={18} />}
              </button>
            </div>

            {/* Call for Order + Shipping Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
              {/* WhatsApp / Call for Order */}
              <div className="rounded-2xl border border-green-100 bg-green-50 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center">
                    <BsWhatsapp size={16} />
                  </span>
                  <p className="font-bold text-sm text-gray-900">{t('callForOrder')}</p>
                </div>
                <a
                  href={whatsappLink(`Hi FunGearBD, I want to order "${product.name}" (৳${product.price}).`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-white border border-green-200 rounded-lg px-3 py-2 text-green-700 font-semibold text-sm hover:bg-green-100 transition-colors"
                >
                  <FaPhoneAlt size={12} /> {site.contact.phone}
                </a>
              </div>

              {/* Shipping Info */}
              <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                <p className="font-bold text-sm text-gray-900 mb-2 flex items-center gap-1.5">
                  <FaTruck size={13} className="text-primary" /> {t('shippingInfo')}
                </p>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('insideDhaka')}</span>
                    <span className="font-semibold text-gray-800">
                      {formatPrice(site.shipping.flatRate)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('outsideDhaka')}</span>
                    <span className="font-semibold text-gray-800">
                      {formatPrice(site.shipping.flatRate + 40)}
                    </span>
                  </div>
                  <p className="text-[11px] text-green-600 font-medium pt-1">
                    {t('freeDeliveryOn', { a: formatPrice(site.shipping.freeThreshold) })}
                  </p>
                </div>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-3 border-t border-gray-100 pt-5">
              <div className="flex flex-col items-center text-center gap-1.5">
                <span className="w-11 h-11 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                  <FaCertificate size={20} />
                </span>
                <p className="text-xs font-semibold text-gray-700">{t('genuine')}</p>
              </div>
              <div className="flex flex-col items-center text-center gap-1.5">
                <span className="w-11 h-11 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center">
                  <FaBolt size={20} />
                </span>
                <p className="text-xs font-semibold text-gray-700">{t('fastDelivery')}</p>
              </div>
              <div className="flex flex-col items-center text-center gap-1.5">
                <span className="w-11 h-11 rounded-full bg-red-50 text-red-500 flex items-center justify-center">
                  <FaAward size={20} />
                </span>
                <p className="text-xs font-semibold text-gray-700">{t('authentic')}</p>
              </div>
            </div>
          </div>
        </div>
      </Container>

      {/* ===================== Product Details Tabs (Description / Reviews / Questions) ===================== */}
      <Container id="product-details-tabs" className="pb-10">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden font-pop">
          {/* Tab Navigation Header */}
          <div
            role="tablist"
            aria-label={t('productDescription')}
            className="px-5 sm:px-8 border-b border-gray-200 flex items-center gap-6 sm:gap-10 overflow-x-auto no-scrollbar"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'description'}
              onClick={() => setActiveTab('description')}
              className={`py-4 text-sm sm:text-base whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                activeTab === 'description'
                  ? 'border-primary text-primary font-bold'
                  : 'border-transparent text-gray-500 font-semibold hover:text-primary'
              }`}
            >
              {t('productDescription')}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'reviews'}
              onClick={() => setActiveTab('reviews')}
              className={`py-4 text-sm sm:text-base whitespace-nowrap border-b-2 transition-colors cursor-pointer inline-flex items-center gap-2 ${
                activeTab === 'reviews'
                  ? 'border-primary text-primary font-bold'
                  : 'border-transparent text-gray-500 font-semibold hover:text-primary'
              }`}
            >
              <span>{t('reviews')}</span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                  activeTab === 'reviews' ? 'bg-primary text-white' : 'bg-gry text-gray-600'
                }`}
              >
                {reviews.length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'questions'}
              onClick={() => setActiveTab('questions')}
              className={`py-4 text-sm sm:text-base whitespace-nowrap border-b-2 transition-colors cursor-pointer inline-flex items-center gap-2 ${
                activeTab === 'questions'
                  ? 'border-primary text-primary font-bold'
                  : 'border-transparent text-gray-500 font-semibold hover:text-primary'
              }`}
            >
              <span>{t('questionsTab')}</span>
              {productQuestions.length > 0 && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                    activeTab === 'questions' ? 'bg-primary text-white' : 'bg-gry text-gray-600'
                  }`}
                >
                  {productQuestions.length}
                </span>
              )}
            </button>
          </div>

          {/* Tab Panel: Product Description */}
          {activeTab === 'description' && (
            <div role="tabpanel" className="p-5 sm:p-8 space-y-6">
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">{productDescription}</p>

              {product.highlights?.length > 0 && (
                <div>
                  <h3 className="font-bold text-gray-900 mb-3 text-base">{t('keyFeatures')}</h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {product.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2 text-sm text-gray-700">
                        <FaCheckCircle className="text-accent mt-0.5 shrink-0" size={14} />
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <h3 className="font-bold text-gray-900 mb-3 text-base">{t('specifications')}</h3>
                <div className="max-w-2xl overflow-hidden rounded-xl border border-gray-200">
                  <table className="w-full text-sm">
                    <tbody>
                      {Object.entries(product.specs || {}).map(([key, value], i) => (
                        <tr key={key} className={i % 2 === 0 ? 'bg-gry' : 'bg-white'}>
                          <td className="py-3 px-4 font-semibold text-gray-700 w-2/5">
                            {language === 'bn' ? (SPEC_KEY_BN[key] || key) : key}
                          </td>
                          <td className="py-3 px-4 text-gray-600">
                            {key === 'Category' && language === 'bn' ? categoryLabel : value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="flex gap-3 p-4 rounded-xl bg-gry">
                  <FaTruck className="text-primary mt-0.5 shrink-0" size={18} />
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1 text-sm">{t('deliveryReturns')}</h4>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {t('deliveryReturnsText')}
                    </p>
                  </div>
                </div>
                <div className="flex gap-3 p-4 rounded-xl bg-gry">
                  <FaShieldAlt className="text-primary mt-0.5 shrink-0" size={16} />
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1 text-sm">{t('warranty')}</h4>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {language === 'bn' ? t('warrantyDefault') : (product.specs?.Warranty || t('warrantyDefault'))}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab Panel: Customer Reviews */}
          {activeTab === 'reviews' && (
            <div role="tabpanel" className="p-5 sm:p-8 space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2 pb-4 border-b border-gray-100">
                <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                  {t('customerReviews')} ({reviews.length})
                </h2>
                <div className="flex items-center gap-2">
                  <Stars value={ratingAvg} size={14} />
                  <span className="text-sm font-bold text-gray-800">{ratingAvg.toFixed(1)}</span>
                </div>
              </div>

              {reviews.length === 0 ? (
                <p className="text-center text-sm text-gray-500 py-8">{t('noReviewsYet')}</p>
              ) : (
                reviews.map((r, i) => (
                  <div key={i} className="border border-gray-100 rounded-xl p-5">
                    <div className="flex items-center justify-between mb-2 gap-3 flex-wrap">
                      <div className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-full bg-primary text-white text-xs font-semibold flex items-center justify-center">
                          {r.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-gray-800">{r.name}</p>
                          <p className="text-xs text-gray-400">{r.date}</p>
                        </div>
                      </div>
                      <Stars value={r.rating} size={12} />
                    </div>
                    <h5 className="text-sm font-semibold text-gray-800 mb-1">{r.title}</h5>
                    <p className="text-sm text-gray-600 leading-relaxed">{r.body}</p>
                  </div>
                ))
              )}

              {/* Write Review Form */}
              <form onSubmit={handleReviewSubmit} className="border border-gray-200 rounded-xl p-5 space-y-3 bg-gry/40 mt-6">
                <h4 className="font-semibold text-sm text-gray-900">{t('writeReview')}</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={reviewForm.rating}
                    onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                    className="fromInput text-xs"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>{n} {n > 1 ? t('stars') : t('star')}</option>
                    ))}
                  </select>
                  <input
                    value={reviewForm.title}
                    onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                    placeholder={t('reviewTitle')}
                    className="fromInput text-xs"
                  />
                </div>
                <textarea
                  rows={3}
                  value={reviewForm.body}
                  onChange={(e) => setReviewForm({ ...reviewForm, body: e.target.value })}
                  placeholder={t('shareExperience')}
                  className="fromInput text-xs resize-none"
                  required
                />
                <button type="submit" className="btn-primary px-6 py-2 text-xs">
                  {t('submitReview')}
                </button>
              </form>
            </div>
          )}

          {/* Tab Panel: Product Questions */}
          {activeTab === 'questions' && (
            <div role="tabpanel" className="p-5 sm:p-8">
              <div className="flex items-start sm:items-center justify-between gap-4 flex-wrap pb-6 border-b border-gray-100">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-gray-900">{t('questionsTitle')}</h2>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">{t('questionsSubtitle')}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQuestionForm((prev) => !prev)}
                  className="bg-primary text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-primary-dark transition-colors shrink-0 cursor-pointer"
                >
                  {showQuestionForm ? t('cancel') : t('askQuestionBtn')}
                </button>
              </div>

              {showQuestionForm && (
                <form
                  onSubmit={handleQuestionSubmit}
                  className="border border-gray-200 rounded-xl p-5 space-y-3 bg-gry/40 mt-6"
                >
                  <h4 className="font-semibold text-sm text-gray-900">{t('askQuestionBtn')}</h4>
                  <input
                    type="text"
                    value={questionForm.name}
                    onChange={(e) => setQuestionForm({ ...questionForm, name: e.target.value })}
                    placeholder={user?.name || t('yourNameLabel')}
                    className="fromInput text-xs"
                  />
                  <textarea
                    rows={3}
                    value={questionForm.question}
                    onChange={(e) => setQuestionForm({ ...questionForm, question: e.target.value })}
                    placeholder={t('questionPlaceholder')}
                    className="fromInput text-xs resize-none"
                    required
                  />
                  <div className="flex items-center gap-3">
                    <button type="submit" className="btn-primary px-6 py-2 text-xs">
                      {t('submitQuestionBtn')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowQuestionForm(false)}
                      className="text-xs font-semibold text-gray-500 hover:text-gray-800 px-3 py-2 cursor-pointer"
                    >
                      {t('cancel')}
                    </button>
                  </div>
                </form>
              )}

              {productQuestions.length === 0 ? (
                <p className="text-center text-sm text-gray-500 py-12">{t('noQuestionsYet')}</p>
              ) : (
                <div className="space-y-4 mt-6">
                  {productQuestions.map((q) => {
                    const displayDate = q.createdAt
                      ? new Date(q.createdAt).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })
                      : t('recent')
                    const initials = (q.customerName || 'G')
                      .split(' ')
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join('')
                      .toUpperCase()
                    return (
                      <div key={q.id} className="border border-gray-100 rounded-xl p-5 space-y-3">
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                          <div className="flex items-center gap-3">
                            <span className="w-9 h-9 rounded-full bg-primary text-white text-xs font-semibold flex items-center justify-center">
                              {initials}
                            </span>
                            <div>
                              <p className="text-sm font-semibold text-gray-800">{q.customerName}</p>
                              <p className="text-xs text-gray-400">{displayDate}</p>
                            </div>
                          </div>
                          {!q.answer && (
                            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-gry text-gray-600">
                              {t('awaitingReplyBadge')}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-800 font-medium leading-relaxed">{q.question}</p>
                        {q.answer && (
                          <div className="bg-gry rounded-lg p-3.5 text-xs sm:text-sm text-gray-700 border-l-2 border-primary">
                            <span className="font-semibold text-primary block mb-1">{t('storeReplyLabel')}:</span>
                            {q.answer}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </Container>

      {/* ===================== Related Products ===================== */}
      {related.length > 0 && (
        <Container className="pb-16">
          <div className="text-center mb-8">
            <h2 className="font-pop text-2xl font-bold text-gray-900 mb-1">{t('relatedProducts')}</h2>
            <p className="font-pop text-sm text-gray-500">{t('youMightAlsoLike')}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </Container>
      )}
    </>
  )
}

export default Details
