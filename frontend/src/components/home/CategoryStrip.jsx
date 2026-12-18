import React from 'react'
import { Link } from 'react-router'
import { useSelector } from 'react-redux'
import { useTranslation } from '../../hooks/useTranslation'
import Container from '../layout/Container'
import SectionHeader from './SectionHeader'
import { selectProductCategories } from '../../slices/productSlice'
import { categories as fallbackCategories } from '../../data/products'
import { getLocalizedCategoryName } from '../../data/siteTranslationsBn'
import { isSupabaseCatalogConfigured } from '../../services/supabaseProducts'
import {
  FaBaby, FaClock, FaGem, FaHeart, FaLaptop, FaPuzzlePiece, FaShoppingBag, FaUtensils, FaTh,
} from 'react-icons/fa'

const categoryIcons = {
  'electronics-gadgets': FaLaptop,
  'baby-item': FaBaby,
  toys: FaPuzzlePiece,
  watches: FaClock,
  'kitchen-accessories': FaUtensils,
  beauty: FaHeart,
  bags: FaShoppingBag,
  jewellery: FaGem,
}

const CategoryStrip = () => {
  const dynamicCategories = useSelector(selectProductCategories)
  const displayCategories = isSupabaseCatalogConfigured ? dynamicCategories : (dynamicCategories?.length > 0 ? dynamicCategories : fallbackCategories)
  const { t, language } = useTranslation()
  if (!displayCategories?.length) return null

  return (
    <Container className="py-10 sm:py-14">
      <SectionHeader
        eyebrow={t('shopByCategory')}
        title={t('featuredCategories')}
        subtitle={t('featuredCategoriesSubtitle')}
        viewAll="/shop"
        align="center"
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-3 sm:gap-5">
        {displayCategories.map((cat) => {
          const catName = getLocalizedCategoryName(cat.slug, cat.name, language)
          const CategoryIcon = categoryIcons[cat.slug] || FaTh
          return (
            <Link
              key={cat.slug}
              to={`/shop?category=${cat.slug}`}
              className="group bg-white border border-gray-200 rounded-xl p-4 sm:p-5 flex flex-col items-center text-center hover:border-primary hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
            >
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gry flex items-center justify-center overflow-hidden mb-3 group-hover:bg-accent/15 transition-colors">
                {cat.image ? <img
                  src={cat.image}
                  alt={catName}
                  loading="lazy"
                  className="max-h-[70%] max-w-[70%] object-contain transition-transform duration-300 group-hover:scale-110"
                /> : <CategoryIcon aria-hidden="true" className="text-3xl text-primary/70" />}
              </div>
              <h3 className="font-pop font-semibold text-sm text-gray-800 group-hover:text-primary transition-colors leading-snug">
                {catName}
              </h3>
            </Link>
          )
        })}
      </div>
    </Container>
  )
}

export default CategoryStrip
