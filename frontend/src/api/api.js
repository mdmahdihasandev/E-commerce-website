import {
  fetchPublishedCategoriesFromSupabase,
  fetchPublishedCollectionsFromSupabase,
  fetchPublishedProductsFromSupabase,
  isSupabaseCatalogConfigured,
} from '../services/supabaseProducts'

const CATALOG_CACHE_KEY = 'fg_supabase_catalog_cache_v1'

export const getSupabaseCatalogCache = () => {
  if (!isSupabaseCatalogConfigured) return { products: [], categories: [], collections: [] }
  try {
    const cached = JSON.parse(localStorage.getItem(CATALOG_CACHE_KEY) || 'null')
    if (!cached || !Array.isArray(cached.products) || !Array.isArray(cached.categories)) {
      return { products: [], categories: [], collections: [] }
    }
    // Supabase product IDs begin at 1,000,000; discard any stale/demo items.
    return {
      products: cached.products.filter((product) => Number(product.id) >= 1000000),
      categories: cached.categories,
      collections: Array.isArray(cached.collections) ? cached.collections : [],
    }
  } catch {
    return { products: [], categories: [], collections: [] }
  }
}

export const getBootstrapProducts = () => getSupabaseCatalogCache().products

const saveCatalogCache = (patch) => {
  try {
    localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify({ ...getSupabaseCatalogCache(), ...patch }))
  } catch {
    // The live Supabase response still works when browser storage is unavailable.
  }
}

export const fetchProductsFromApi = async () => {
  if (!isSupabaseCatalogConfigured) {
    return { success: false, products: [], categories: [], collections: [] }
  }
  try {
    const products = await fetchPublishedProductsFromSupabase()
    saveCatalogCache({ products })
    return { success: true, fromSupabase: true, products }
  } catch (error) {
    console.warn('Supabase storefront products could not be loaded:', error.message)
    return { success: false, error: error.message, products: [] }
  }
}

export const fetchCatalogMetadataFromApi = async () => {
  if (!isSupabaseCatalogConfigured) {
    return { success: false, categories: [], collections: [] }
  }
  try {
    const [categories, collections] = await Promise.all([
      fetchPublishedCategoriesFromSupabase(),
      fetchPublishedCollectionsFromSupabase(),
    ])
    saveCatalogCache({ categories, collections })
    return { success: true, categories, collections }
  } catch (error) {
    console.warn('Supabase storefront categories could not be loaded:', error.message)
    return { success: false, error: error.message, categories: [], collections: [] }
  }
}

export const fetchProductByIdFromApi = async (id) => {
  if (!isSupabaseCatalogConfigured) return null
  try {
    const products = await fetchPublishedProductsFromSupabase()
    return products.find((product) => Number(product.id) === Number(id)) || null
  } catch {
    return null
  }
}

export const searchProductsFromApi = async (query) => {
  if (!isSupabaseCatalogConfigured) return []
  try {
    const products = await fetchPublishedProductsFromSupabase()
    const term = String(query || '').trim().toLowerCase()
    return products.filter((product) =>
      `${product.name} ${product.brand} ${product.categoryName} ${product.description}`.toLowerCase().includes(term)
    )
  } catch {
    return []
  }
}
