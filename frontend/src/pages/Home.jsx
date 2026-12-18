import React, { Suspense, lazy, useCallback, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import Container from '../components/layout/Container'
import { useSEO } from '../hooks/useSEO'
import HeroSlider from '../components/home/HeroSlider'
import CategoryStrip from '../components/home/CategoryStrip'
import ProductSection from '../components/home/ProductSection'
import { FaTruck, FaShieldAlt, FaUndoAlt, FaHeadset } from 'react-icons/fa'
import PromoBanner from '../components/home/PromoBanner'
import Testimonials from '../components/Testimonials'

const FeaturedCollections = lazy(() => import('../components/home/FeaturedCollections'))
const QuickViewModal = lazy(() => import('../components/QuickViewModal'))
import { selectAllProducts } from '../slices/productSlice'
import {
  getTrendingProducts,
  getBestSellingProducts,
  getNewArrivals,
} from '../data/products'
import { useTranslation } from '../hooks/useTranslation'
import { isSupabaseCatalogConfigured } from '../services/supabaseProducts'

const Home = () => {
  const [quickView, setQuickView] = useState(null)
  const openQuickView = useCallback((product) => setQuickView(product), [])
  const { t } = useTranslation()

  const features = [
    { icon: FaTruck, title: t('freeShipping'), desc: t('freeShippingDesc') },
    { icon: FaShieldAlt, title: t('securePayment'), desc: t('securePaymentDesc') },
    { icon: FaUndoAlt, title: t('easyReturn'), desc: t('easyReturnDesc') },
    { icon: FaHeadset, title: t('dedicatedSupport'), desc: t('dedicatedSupportDesc') },
  ]

  const allProducts = useSelector(selectAllProducts)
  const liveTrustFeatures = useSelector((state) => state.storeData.trustFeatures)
  const trustIcons = { truck: FaTruck, shield: FaShieldAlt, undo: FaUndoAlt, headset: FaHeadset }
  const visibleFeatures = isSupabaseCatalogConfigured
    ? liveTrustFeatures.filter((feature) => feature.active).map((feature) => ({ icon: trustIcons[feature.icon] || FaTruck, title: feature.title, desc: feature.description }))
    : features
  const trending = useMemo(() => isSupabaseCatalogConfigured
    ? allProducts.filter((product) => product.showInTrending).slice(0, 8)
    : getTrendingProducts(8, allProducts), [allProducts])
  const bestSelling = useMemo(() => isSupabaseCatalogConfigured
    ? allProducts.filter((product) => product.showInBestSelling).slice(0, 8)
    : getBestSellingProducts(8, allProducts), [allProducts])
  const newArrivals = useMemo(() => {
    if (!isSupabaseCatalogConfigured) return getNewArrivals(8, allProducts)
    const selected = allProducts.filter((product) => product.showInNewArrivals)
    // Older products added before homepage flags existed still appear as new
    // arrivals until the owner explicitly picks products for that section.
    return (selected.length ? selected : allProducts).slice(0, 8)
  }, [allProducts])

  useSEO({
    title: 'Gadgets, Gaming Gear & Everyday Tech',
    documentTitle: 'Fun Gear BD | Fun Starts Here!',
    description:
      'Shop genuine headphones, smart watches, gaming gear and tech accessories at FunGearBD. Fast delivery across Bangladesh, cash on delivery and easy returns.',
  })

  return (
    <>
      <HeroSlider />
      <PromoBanner />

      {/* Trust features */}
      <Container className="py-8 sm:py-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {visibleFeatures.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-3.5 p-4 bg-gry rounded-xl hover:shadow-md transition-shadow">
              <span className="w-12 h-12 shrink-0 rounded-full bg-white flex items-center justify-center">
                <Icon className="text-primary text-xl" />
              </span>
              <span>
                <span className="block font-pop font-semibold text-sm text-gray-900">{title}</span>
                <span className="block font-pop text-xs text-gray-500">{desc}</span>
              </span>
            </div>
          ))}
        </div>
      </Container>

      <CategoryStrip />

      <ProductSection
        eyebrow={t('trendingEyebrow')}
        title={t('trendingTitle')}
        subtitle={t('trendingSubtitle')}
        products={trending}
        viewAll="/shop"
        onQuickView={openQuickView}
      />

      <ProductSection
        eyebrow={t('bestSellingEyebrow')}
        title={t('bestSellingTitle')}
        subtitle={t('bestSellingSubtitle')}
        products={bestSelling}
        viewAll="/shop"
        onQuickView={openQuickView}
        tone="tint"
      />

      <Suspense fallback={null}>
        <FeaturedCollections />
      </Suspense>

      <ProductSection
        eyebrow={t('newArrivalsEyebrow')}
        title={t('newArrivalsTitle')}
        subtitle={t('newArrivalsSubtitle')}
        products={newArrivals}
        viewAll="/shop"
        onQuickView={openQuickView}
      />

      <Testimonials />

      {quickView && (
        <Suspense fallback={null}>
          <QuickViewModal product={quickView} onClose={() => setQuickView(null)} />
        </Suspense>
      )}
    </>
  )
}

export default Home
