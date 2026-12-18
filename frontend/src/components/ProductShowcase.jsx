import React, { useState } from 'react'
import { Link } from 'react-router'
import Container from './layout/Container'
import ProductCard from '../components/ProductCard'
import { useTranslation } from '../hooks/useTranslation'
import { getLocalizedCategoryName } from '../data/siteTranslationsBn'

const ProductShowcase = ({ allData, title, isCategory, viewAllLink, defaultShowAll = false }) => {
  const [showAll, setShowAll] = useState(defaultShowAll)
  const { t, language } = useTranslation()

  const displayedData = isCategory
    ? allData
    : (showAll ? allData : allData.slice(0, 5))

  const handleViewAllClick = (e) => {
    if (!isCategory) {
      e.preventDefault()
      setShowAll((prev) => !prev)
    }
  }

  return (
    <Container className="py-6 sm:py-10">
      <div className="flex justify-between items-center mb-6 sm:mb-8">
        <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold font-pop text-black">{title}</h2>
        {viewAllLink && isCategory ? (
          <Link
            to={viewAllLink}
            className="text-primary font-semibold font-pop hover:underline text-sm sm:text-base lg:text-lg shrink-0"
          >
            {t('viewAll')}
          </Link>
        ) : !defaultShowAll ? (
          <button
            type="button"
            onClick={handleViewAllClick}
            className="text-primary font-semibold font-pop hover:underline text-sm sm:text-base lg:text-lg shrink-0 cursor-pointer"
          >
            {showAll ? (t('previous') + ' ←') : t('viewAll')}
          </button>
        ) : null}
      </div>

      {isCategory ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4 lg:gap-6">
          {displayedData.map((item) => {
            const isSelected = item.isActive
            const catName = getLocalizedCategoryName(item.slug, item.name, language)
            return (
              <Link
                key={item.slug || item.id || item.name}
                to={`/shop?category=${item.slug}`}
                className={`group border rounded-lg p-3 sm:p-4 transition-all duration-300 cursor-pointer bg-white flex flex-col items-center justify-between ${isSelected
                    ? 'border-primary text-primary shadow-sm'
                    : 'border-gray-200 text-gray-800 hover:border-primary hover:text-primary hover:shadow-md'
                  }`}
              >
                <div className="w-full h-28 sm:h-32 md:h-36 flex items-center justify-center mb-2 sm:mb-3 overflow-hidden">
                  <img
                    src={item.image}
                    alt={catName}
                    loading="lazy"
                    decoding="async"
                    className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="text-center">
                  <h3 className="font-pop font-semibold text-xs sm:text-sm md:text-base line-clamp-1 transition-colors duration-300">
                    {catName}
                  </h3>
                </div>
              </Link>
            )
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-0 border border-gray-200 rounded-lg overflow-hidden">
          {displayedData.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      )}
    </Container>
  )
}

export default ProductShowcase
