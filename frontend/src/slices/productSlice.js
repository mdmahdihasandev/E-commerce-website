import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { fetchCatalogMetadataFromApi, fetchProductsFromApi, getSupabaseCatalogCache } from '../api/api'
import { products as initialProducts, categories as initialCategories, setProductsCache } from '../data/products'
import { readStorage, STORAGE_KEYS, writeStorage } from '../services/storageService'
import { isSupabaseCatalogConfigured } from '../services/supabaseProducts'
import { collections as initialCollections } from '../data/products'

const loadProductOverrides = () =>
  readStorage(STORAGE_KEYS.PRODUCT_OVERRIDES, { added: [], updated: {}, deletedIds: [] })

const loadCategoryOverrides = () =>
  readStorage(STORAGE_KEYS.CATEGORY_OVERRIDES, { added: [], updated: {}, deletedSlugs: [] })

const applyProductOverrides = (baseItems = []) => {
  if (isSupabaseCatalogConfigured) return baseItems
  const overrides = loadProductOverrides()
  const deletedSet = new Set((overrides.deletedIds || []).map(Number))
  const updatedMap = overrides.updated || {}

  const mergedBase = baseItems
    .filter((p) => !deletedSet.has(Number(p.id)))
    .map((p) => (updatedMap[p.id] ? { ...p, ...updatedMap[p.id] } : p))

  const existingIds = new Set(mergedBase.map((p) => Number(p.id)))
  const added = (overrides.added || []).filter((p) => !deletedSet.has(Number(p.id)) && !existingIds.has(Number(p.id)))
  return [...added, ...mergedBase]
}

const CANONICAL_SLUGS = new Set([
  'electronics-gadgets',
  'baby-item',
  'toys',
  'watches',
  'kitchen-accessories',
  'beauty',
  'bags',
  'jewellery',
])

// These match the starter category rows created by the Supabase migration.
// Render them immediately on a cold visit, then replace with live dashboard data.
const SUPABASE_STARTER_CATEGORIES = [
  ['electronics-gadgets', 'Electronics & Gadgets'],
  ['baby-item', 'Baby Item'],
  ['toys', 'Toys'],
  ['watches', 'Watches'],
  ['kitchen-accessories', 'Kitchen Accessories'],
  ['beauty', 'Beauty'],
  ['bags', 'Bags'],
  ['jewellery', 'Jewellery'],
].map(([slug, name], index) => ({ slug, name, nameBn: '', image: '', active: true, order: index + 1 }))

const applyCategoryOverrides = (baseCats = []) => {
  if (isSupabaseCatalogConfigured) return baseCats
  const overrides = loadCategoryOverrides()
  const deletedSet = new Set(overrides.deletedSlugs || [])
  const updatedMap = overrides.updated || {}

  const source = (baseCats && baseCats.length > 0 ? baseCats : initialCategories)
    .filter((c) => CANONICAL_SLUGS.has(c.slug))

  const merged = source
    .filter((c) => !deletedSet.has(c.slug))
    .map((c) => (updatedMap[c.slug] ? { ...c, ...updatedMap[c.slug] } : c))

  initialCategories.forEach((cat) => {
    if (!deletedSet.has(cat.slug) && !merged.some((c) => c.slug === cat.slug)) {
      merged.push(cat)
    }
  })

  return merged
}

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (_, { rejectWithValue }) => {
    const result = await fetchProductsFromApi()
    if (result.success) {
      const mergedProducts = applyProductOverrides(result.products)
      setProductsCache(mergedProducts)
      return { ...result, products: mergedProducts }
    }
    return rejectWithValue(result.error || 'Failed to fetch products')
  },
  {
    // React StrictMode may start effects twice in development; do not duplicate
    // the Supabase products read while the first request is still active.
    condition: (_, { getState }) => getState().products.status !== 'loading',
  }
)

export const fetchCatalogMetadata = createAsyncThunk(
  'products/fetchCatalogMetadata',
  async (_, { rejectWithValue }) => {
    const result = await fetchCatalogMetadataFromApi()
    if (!result.success) return rejectWithValue(result.error || 'Failed to fetch catalog categories')
    const categories = applyCategoryOverrides(result.categories)
    return { ...result, categories }
  },
  { condition: (_, { getState }) => getState().products.metadataStatus !== 'loading' }
)

const cachedCatalog = isSupabaseCatalogConfigured ? getSupabaseCatalogCache() : null
const bootstrappedProducts = isSupabaseCatalogConfigured
  ? cachedCatalog.products
  : applyProductOverrides(initialProducts)
const bootstrappedCategories = isSupabaseCatalogConfigured
  ? (cachedCatalog.categories.length ? cachedCatalog.categories : SUPABASE_STARTER_CATEGORIES)
  : applyCategoryOverrides(initialCategories)
const bootstrappedCollections = isSupabaseCatalogConfigured ? cachedCatalog.collections : initialCollections
setProductsCache(bootstrappedProducts, bootstrappedCategories, bootstrappedCollections)

const productSlice = createSlice({
  name: 'products',
  initialState: {
    items: bootstrappedProducts,
    categories: bootstrappedCategories,
    collections: bootstrappedCollections,
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    metadataStatus: 'idle',
    error: null,
  },
  reducers: {
    setProducts: (state, action) => {
      state.items = action.payload
      setProductsCache(action.payload, state.categories)
    },
    decrementStockAfterOrder: (state, action) => {
      const orderedItems = action.payload || []
      const overrides = loadProductOverrides()
      orderedItems.forEach((item) => {
        const targetId = Number(item.id)
        const idx = state.items.findIndex((p) => Number(p.id) === targetId)
        if (idx === -1) return
        const currentStock = Number(state.items[idx].stock ?? 0)
        const qty = Number(item.qty || 1)
        const nextStock = Math.max(0, currentStock - qty)
        const nextSold = Number(state.items[idx].sold || 0) + qty
        const merged = {
          ...state.items[idx],
          stock: nextStock,
          inStock: nextStock > 0,
          sold: nextSold,
        }
        state.items[idx] = merged
        const addedIdx = (overrides.added || []).findIndex((p) => Number(p.id) === targetId)
        if (addedIdx >= 0) {
          overrides.added[addedIdx] = merged
        } else {
          overrides.updated = { ...(overrides.updated || {}), [targetId]: merged }
        }
      })
      writeStorage(STORAGE_KEYS.PRODUCT_OVERRIDES, overrides)
      setProductsCache(state.items, state.categories)
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload.products || []
        setProductsCache(state.items)
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || action.error.message
      })
      .addCase(fetchCatalogMetadata.pending, (state) => {
        state.metadataStatus = 'loading'
      })
      .addCase(fetchCatalogMetadata.fulfilled, (state, action) => {
        state.metadataStatus = 'succeeded'
        state.categories = action.payload.categories || []
        state.collections = action.payload.collections || []
        setProductsCache(state.items, state.categories, state.collections)
      })
      .addCase(fetchCatalogMetadata.rejected, (state) => {
        state.metadataStatus = 'failed'
      })
  },
})

export const {
  setProducts,
  decrementStockAfterOrder,
} = productSlice.actions

export const selectAllProducts = (state) => state.products.items
export const selectProductCategories = (state) => state.products.categories
export const selectFeaturedCollections = (state) => state.products.collections
export const selectProductStatus = (state) => state.products.status
export const selectProductError = (state) => state.products.error
export const selectProductById = (id) => (state) =>
  state.products.items.find((p) => Number(p.id) === Number(id))

export default productSlice.reducer
