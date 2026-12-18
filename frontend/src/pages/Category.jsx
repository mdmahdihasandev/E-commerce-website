import React from 'react'
import { useSelector } from 'react-redux'
import ProductShowcase from '../components/ProductShowcase'
import { selectAllProducts, selectProductCategories } from '../slices/productSlice'
import { useTranslation } from '../hooks/useTranslation'

const Category = () => {
  const allProducts = useSelector(selectAllProducts)
  const allCategories = useSelector(selectProductCategories)
  const { t } = useTranslation()

  return (
    <>
      <ProductShowcase allData={allCategories} title={t('allCategories')} isCategory={true} />
      <ProductShowcase allData={allProducts} title={t('allProducts')} isCategory={false} defaultShowAll={true} />
    </>
  )
}

export default Category
