/**
 * FunGearBD — Product data catalogue backed by src/api/api.js.
 * Bootstraps instantaneously from cached API / curated items and updates via Redux.
 */

import { getBootstrapProducts } from '../api/api'

/* -------------------------------------------------------------------------- */
/*  Categories                                                                */
/* -------------------------------------------------------------------------- */

export let categories = []

export const categorySlugs = categories.map((c) => c.slug)

export const popularTags = [
  'Electronics & Gadgets', 'Baby Item', 'Toys', 'Watches',
  'Kitchen Accessories', 'Beauty', 'Bags', 'Jewellery',
  'Best Seller', 'New Arrival',
]

/* -------------------------------------------------------------------------- */
/*  Products                                                                  */
/* -------------------------------------------------------------------------- */

export let products = getBootstrapProducts()

export const setProductsCache = (newProducts, newCategories, newCollections) => {
  if (Array.isArray(newProducts)) products = newProducts
  if (Array.isArray(newCategories)) categories = newCategories
  if (Array.isArray(newCollections)) collections = newCollections
}

export const getCategoryCounts = (list = products) => {
  const counts = {}
  list.forEach((p) => {
    if (p.category) {
      counts[p.category] = (counts[p.category] || 0) + 1
    }
  })
  return counts
}

export const getPriceBounds = (list = products) => {
  if (!list || list.length === 0) return { min: 0, max: 100000 }
  const prices = list.map((p) => Number(p.price) || 0)
  return {
    min: Math.floor(Math.min(...prices)),
    max: Math.ceil(Math.max(...prices)),
  }
}

export const getSaleProducts = (limit = 3, list = products) =>
  list.filter((p) => p.sale).slice(0, limit)

export const getProductById = (id, list = products) =>
  list.find((p) => Number(p.id) === Number(id))

export const getProductsByCategory = (slug, list = products) =>
  slug ? list.filter((p) => p.category === slug) : list

export const getCategoryName = (slug) =>
  categories.find((c) => c.slug === slug)?.name ||
  slug?.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) ||
  slug

export const searchProducts = (query, list = products) => {
  const q = query.trim().toLowerCase()
  if (!q) return list
  return list.filter(
    (p) =>
      p.name?.toLowerCase().includes(q) ||
      p.brand?.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q) ||
      p.tags?.some((t) => t.toLowerCase().includes(q)) ||
      p.category?.replace(/-/g, ' ').includes(q)
  )
}

/* --- Home page collections ------------------------------------------------ */

export const getTrendingProducts = (limit = 8, list = products) =>
  [...list].sort((a, b) => (b.sold || 0) - (a.sold || 0)).slice(0, limit)

export const getBestSellingProducts = (limit = 8, list = products) => {
  const matched = list.filter(
    (p) => p.tags?.some((t) => /best/i.test(t)) || (p.sold && p.sold > 80)
  )
  return (matched.length > 0 ? matched : list).slice(0, limit)
}

export const getNewArrivals = (limit = 8, list = products) => {
  const matched = list.filter(
    (p) => p.tags?.some((t) => /new/i.test(t)) || p.id > 10
  )
  return (matched.length > 0 ? matched : [...list].reverse()).slice(0, limit)
}

export const getDealProducts = (limit = 4, list = products) =>
  list.filter((p) => p.sale && p.oldPrice).slice(0, limit)

export let collections = []

/* --- Deterministic demo reviews ------------------------------------------- */

const reviewPool = [
  { name: 'Tanvir Ahmed', rating: 5, title: 'Excellent quality', body: 'Delivery was super fast and the product quality exceeded my expectation. Fully genuine, exactly as described.' },
  { name: 'Nusrat Jahan', rating: 5, title: 'Worth every taka', body: 'Been using it daily for a month now with zero issues. Build quality feels premium and battery life is great.' },
  { name: 'Rakib Hasan', rating: 4, title: 'Very good, minor delay', body: 'Product is fantastic. Shipping took an extra day but customer support on WhatsApp kept me updated.' },
  { name: 'Sadia Islam', rating: 5, title: 'Highly recommended', body: 'Packaging was neat and secure. Working perfectly. Will definitely order from FunGearBD again.' },
  { name: 'Mehedi Karim', rating: 4, title: 'Great value', body: 'Good value for the price. Setup was simple and everything matched the description on the site.' },
]

export const getProductReviews = (product) => {
  if (!product) return []
  // If the product has reviews from dummy API, use them
  if (Array.isArray(product.raw?.reviews) && product.raw.reviews.length > 0) {
    return product.raw.reviews.map((r) => ({
      name: r.reviewerName || 'Verified Buyer',
      rating: r.rating || 5,
      title: r.comment || 'Verified purchase',
      body: r.comment || 'Product is great and as described.',
      date: r.date ? new Date(r.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recent',
    }))
  }
  const offset = product.id % reviewPool.length
  const count = 3 + (product.id % 2)
  return Array.from({ length: count }, (_, i) => {
    const r = reviewPool[(offset + i) % reviewPool.length]
    return { ...r, date: `${((i + product.id) % 28) + 1} Aug 2026` }
  })
}
