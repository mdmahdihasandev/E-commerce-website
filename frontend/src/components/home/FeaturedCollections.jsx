import React from 'react'
import { Link } from 'react-router'
import Container from '../layout/Container'
import SectionHeader from './SectionHeader'
import { FaArrowRight } from 'react-icons/fa'
import { useTranslation } from '../../hooks/useTranslation'
import { COLLECTIONS_BN } from '../../data/siteTranslationsBn'
import { useSelector } from 'react-redux'
import { selectAllProducts, selectFeaturedCollections } from '../../slices/productSlice'
import ProductCard from '../ProductCard'

const FeaturedCollections = () => {
  const { t, language } = useTranslation()
  const collections = useSelector(selectFeaturedCollections)
  const featuredProducts = useSelector(selectAllProducts).filter((product) => product.showInFeaturedCollections)
  if (!collections?.length && !featuredProducts.length) return null

  return (
    <Container className="py-10 sm:py-14">
      <SectionHeader
        eyebrow={t('handpicked')}
        title={t('featuredCollections')}
        subtitle={t('featuredCollectionsSubtitle')}
        viewAll="/shop"
        align="center"
      />

      {collections.length > 0 && <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {collections.map((c) => {
          const bn = language === 'bn' ? COLLECTIONS_BN[c.slug] : null
          const title = bn?.title || c.title
          const subtitle = bn?.subtitle || c.subtitle
          return (
            <Link
              key={c.slug}
              to={`/shop?category=${c.slug}`}
              className="group relative rounded-2xl overflow-hidden h-64 sm:h-72 border border-gray-200"
            >
              {c.image && <img
                src={c.image}
                alt={title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />}
              <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <h3 className="font-pop font-bold text-xl text-white">{title}</h3>
                <p className="font-pop text-sm text-white/75 mt-1">{subtitle}</p>
                <span className="inline-flex items-center gap-2 text-accent text-sm font-semibold mt-4 group-hover:gap-3 transition-all">
                  {t('shopCollection')} <FaArrowRight className="text-xs" />
                </span>
              </div>
            </Link>
          )
        })}
      </div>}
      {featuredProducts.length > 0 && (
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
          {featuredProducts.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      )}
    </Container>
  )
}

export default FeaturedCollections
