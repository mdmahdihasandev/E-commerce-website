import React, { Suspense, lazy, useMemo, useState, useCallback } from 'react'
import { useTranslation } from '../hooks/useTranslation'
import { useSearchParams } from 'react-router'
import { useSelector } from 'react-redux'
import { IoOptionsOutline } from 'react-icons/io5'
import Container from '../components/layout/Container'
import ProductCard from '../components/ProductCard'
import FilterSidebar from '../components/FilterSidebar'
import { useSEO } from '../hooks/useSEO'

const QuickViewModal = lazy(() => import('../components/QuickViewModal'))
import { selectAllProducts, selectProductCategories } from '../slices/productSlice'
import {
  popularTags,
  searchProducts,
  getCategoryCounts,
  getPriceBounds,
  getSaleProducts,
} from '../data/products'
import { getLocalizedCategoryName, getLocalizedTag } from '../data/siteTranslationsBn'

const ITEMS_PER_PAGE = 12

const Shop = () => {
  const { t, language } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('search') || ''
  const urlCategory = searchParams.get('category') || ''
  const urlSale = searchParams.get('sale') === 'true'

  const sortOptions = [
    { value: 'latest', label: t('sortLatest') },
    { value: 'price-low', label: t('sortPriceLow') },
    { value: 'price-high', label: t('sortPriceHigh') },
    { value: 'name', label: t('sortName') },
    { value: 'rating', label: t('sortRating') },
  ]

  const allProducts = useSelector(selectAllProducts)
  const allCategories = useSelector(selectProductCategories)

  const priceBounds = useMemo(() => getPriceBounds(allProducts), [allProducts])
  const categoryCounts = useMemo(() => getCategoryCounts(allProducts), [allProducts])
  const saleProducts = useMemo(() => getSaleProducts(3, allProducts), [allProducts])

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [selectedCategories, setSelectedCategories] = useState(urlCategory ? [urlCategory] : [])
  const [prevUrlCategory, setPrevUrlCategory] = useState(urlCategory)
  const [customPriceRange, setCustomPriceRange] = useState(null)
  const priceRange = useMemo(
    () => customPriceRange ?? [priceBounds.min, priceBounds.max],
    [customPriceRange, priceBounds.min, priceBounds.max]
  )
  const [selectedRatings, setSelectedRatings] = useState([])
  const [selectedTags, setSelectedTags] = useState([])
  const [sort, setSort] = useState('latest')
  const [saleOnly, setSaleOnly] = useState(urlSale)
  const [prevUrlSale, setPrevUrlSale] = useState(urlSale)
  const [currentPage, setCurrentPage] = useState(1)
  const [quickView, setQuickView] = useState(null)

  if (urlCategory !== prevUrlCategory) {
    setPrevUrlCategory(urlCategory)
    setSelectedCategories(urlCategory ? [urlCategory] : [])
  }
  if (urlSale !== prevUrlSale) {
    setPrevUrlSale(urlSale)
    setSaleOnly(urlSale)
  }

  const openQuickView = useCallback((product) => setQuickView(product), [])

  const activeCategoryName = selectedCategories.length === 1
    ? allCategories.find((c) => c.slug === selectedCategories[0])?.name
    : null

  useSEO({
    title: search
      ? `Search results for "${search}"`
      : activeCategoryName
        ? activeCategoryName
        : 'Shop All Products',
    description: activeCategoryName
      ? `Browse our ${activeCategoryName} collection at FunGearBD. Genuine products, fast delivery across Bangladesh.`
      : 'Browse headphones, smart watches, gaming gear and tech accessories at FunGearBD. Filter by category, price and rating.',
  })

  const resetPage = () => setCurrentPage(1)

  const toggleCategory = (slug) => {
    resetPage()
    setSelectedCategories((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    )
  }

  const toggleRating = (stars) => {
    resetPage()
    setSelectedRatings((prev) =>
      prev.includes(stars) ? prev.filter((s) => s !== stars) : [...prev, stars]
    )
  }

  const toggleTag = (tag) => {
    resetPage()
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((tg) => tg !== tag) : [...prev, tag]
    )
  }

  const filtered = useMemo(() => {
    let list = search ? searchProducts(search, allProducts) : [...allProducts]

    if (selectedCategories.length > 0) {
      list = list.filter((p) => selectedCategories.includes(p.category))
    }

    if (saleOnly) {
      list = list.filter((p) => p.sale)
    }

    list = list.filter((p) => p.price >= priceRange[0] && p.price <= priceRange[1])

    if (selectedRatings.length > 0) {
      list = list.filter((p) => selectedRatings.some((r) => (p.rating || 0) >= r))
    }

    if (selectedTags.length > 0) {
      list = list.filter((p) => p.tags?.some((tg) => selectedTags.includes(tg)))
    }

    if (sort === 'price-low') list = [...list].sort((a, b) => a.price - b.price)
    if (sort === 'price-high') list = [...list].sort((a, b) => b.price - a.price)
    if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name))
    if (sort === 'rating') list = [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0))
    if (sort === 'latest') list = [...list].sort((a, b) => b.id - a.id)

    return list
  }, [search, selectedCategories, priceRange, selectedRatings, selectedTags, sort, saleOnly, allProducts])

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE))
  const paginated = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  )

  const clearFilters = () => {
    setCurrentPage(1)
    setSelectedCategories([])
    setCustomPriceRange(null)
    setSelectedRatings([])
    setSelectedTags([])
    setSaleOnly(false)
    setSearchParams({})
  }

  const hasActiveFilters =
    selectedCategories.length > 0 ||
    selectedRatings.length > 0 ||
    selectedTags.length > 0 ||
    saleOnly ||
    (customPriceRange !== null && (priceRange[0] !== priceBounds.min || priceRange[1] !== priceBounds.max))

  return (
    <>
      <Container className="py-8 pb-16">
        {/* Toolbar */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 mb-8 font-pop">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="inline-flex items-center gap-2 bg-primary text-white text-sm font-semibold px-5 py-2.5 rounded-full hover:bg-primary-dark transition-colors lg:hidden"
            >
              <IoOptionsOutline size={18} />
              {t('filterBtn')}
            </button>
          </div>

          <div className="flex items-center gap-2 justify-center">
            <span className="text-sm text-gray-600 hidden sm:inline">{t('sortBy')}</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="border border-gray-200 rounded-lg px-4 py-2 font-pop text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer min-w-[160px]"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          <p className="text-sm text-gray-600 text-right">
            <span className="font-semibold text-gray-900">{filtered.length}</span> {t('resultsFound')}
          </p>
        </div>

        <div className="flex gap-8 relative">
          {/* Sidebar — desktop always visible, mobile toggle */}
          <div
            className={`${
              sidebarOpen ? 'fixed inset-0 z-50 lg:static lg:inset-auto' : 'hidden lg:block'
            } lg:w-[280px] shrink-0`}
          >
            {sidebarOpen && (
              <button
                type="button"
                aria-label="Close filters"
                className="fixed inset-0 bg-black/40 lg:hidden"
                onClick={() => setSidebarOpen(false)}
              />
            )}
            <div
              className={`${
                sidebarOpen
                  ? 'fixed top-0 left-0 h-full w-[300px] max-w-[85vw] bg-white z-50 overflow-y-auto p-6 shadow-xl lg:static lg:w-auto lg:max-w-none lg:shadow-none lg:p-0'
                  : ''
              }`}
            >
              {sidebarOpen && (
                <div className="flex items-center justify-between mb-6 lg:hidden">
                  <h3 className="font-pop font-bold text-lg">{t('filters')}</h3>
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="text-gray-500 hover:text-gray-800 text-xl leading-none"
                  >
                    ×
                  </button>
                </div>
              )}

              <div className="hidden lg:flex items-center justify-between gap-2 mb-6">
                <h2 className="font-pop font-bold text-lg text-gray-900 inline-flex items-center gap-2">
                  <IoOptionsOutline size={18} className="text-primary" />
                  {t('filters')}
                </h2>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-sm text-gray-500 hover:text-primary underline"
                  >
                    {t('clearAll')}
                  </button>
                )}
              </div>

              <FilterSidebar
                categories={allCategories}
                categoryCounts={categoryCounts}
                selectedCategories={selectedCategories}
                onCategoryToggle={toggleCategory}
                priceBounds={priceBounds}
                priceRange={priceRange}
                onPriceChange={(next) => { resetPage(); setCustomPriceRange(next) }}
                selectedRatings={selectedRatings}
                onRatingToggle={toggleRating}
                popularTags={popularTags}
                selectedTags={selectedTags}
                onTagToggle={toggleTag}
                saleProducts={saleProducts}
              />
            </div>
          </div>

          {/* Product grid */}
          <div className="flex-1 min-w-0">
            {search && (
              <p className="font-pop text-sm text-gray-500 mb-4">
                {t('showingResultsFor')} &ldquo;{search}&rdquo;
              </p>
            )}

            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 mb-5 font-pop">
                <span className="text-sm text-gray-500">{t('activeFilters')}</span>
                {selectedCategories.map((slug) => {
                  const found = allCategories.find((c) => c.slug === slug)
                  return (
                    <button
                      key={slug}
                      type="button"
                      onClick={() => toggleCategory(slug)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20"
                    >
                      {getLocalizedCategoryName(slug, found?.name || slug, language)} ×
                    </button>
                  )
                })}
                {selectedTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20"
                  >
                    {getLocalizedTag(tag, language)} ×
                  </button>
                ))}
                {selectedRatings.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => toggleRating(r)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20"
                  >
                    {r}★+ ×
                  </button>
                ))}
                {saleOnly && (
                  <button
                    type="button"
                    onClick={() => { setSaleOnly(false); resetPage() }}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20"
                  >
                    {t('saleOnlyChip')} ×
                  </button>
                )}
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs text-gray-500 hover:text-primary underline ml-1"
                >
                  {t('clearAll')}
                </button>
              </div>
            )}

            {filtered.length === 0 ? (
              <div className="text-center py-20 font-pop">
                <p className="text-gray-500 text-lg mb-2">{t('noProductsFoundFilter')}</p>
                <p className="text-gray-400 text-sm mb-4">{t('adjustFiltersHint')}</p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="bg-primary text-white px-6 py-2.5 rounded-full font-semibold hover:bg-primary-dark transition-colors"
                  >
                    {t('clearAllFilters')}
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {paginated.map((product) => (
                    <ProductCard key={product.id} product={product} onQuickView={openQuickView} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-center flex-wrap gap-2 mt-10 font-pop">
                    <button
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((p) => p - 1)}
                      className="px-4 py-2 rounded-lg border border-gray-200 text-sm disabled:opacity-40 hover:border-primary hover:text-primary transition-colors cursor-pointer"
                    >
                      {t('prevArrow')}
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                      .reduce((acc, p, idx, arr) => {
                        if (idx > 0 && p - arr[idx - 1] > 1) acc.push(`ellipsis-${p}`)
                        acc.push(p)
                        return acc
                      }, [])
                      .map((entry) =>
                        typeof entry === 'string' ? (
                          <span key={entry} className="px-2 text-sm text-gray-400">…</span>
                        ) : (
                          <button
                            key={entry}
                            type="button"
                            onClick={() => setCurrentPage(entry)}
                            className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                              currentPage === entry
                                ? 'bg-primary text-white'
                                : 'border border-gray-200 hover:border-primary hover:text-primary'
                            }`}
                          >
                            {entry}
                          </button>
                        )
                      )}
                    <button
                      type="button"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage((p) => p + 1)}
                      className="px-4 py-2 rounded-lg border border-gray-200 text-sm disabled:opacity-40 hover:border-primary hover:text-primary transition-colors cursor-pointer"
                    >
                      {t('nextArrow')}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </Container>

      {quickView && (
        <Suspense fallback={null}>
          <QuickViewModal product={quickView} onClose={() => setQuickView(null)} />
        </Suspense>
      )}
    </>
  )
}

export default Shop
