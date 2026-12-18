const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '')
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseCatalogConfigured = Boolean(supabaseUrl && supabaseKey)

const publicHeaders = { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` }
const PRODUCT_COLUMNS = 'id,name,name_bn,brand,price,old_price,rating,rating_count,sale,stock,sold,category,category_name,tags,highlights,description,description_bn,specs,image_url,image_urls,show_in_new_arrivals,show_in_trending,show_in_best_selling,show_in_featured_collections'

const fetchRows = async (table, query) => {
  const response = await fetch(`${supabaseUrl}/rest/v1/${table}?${query}`, {
    headers: publicHeaders,
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw new Error(`Supabase ${table} request returned ${response.status}${detail ? `: ${detail}` : ''}`)
  }
  return response.json()
}

export const fetchPublishedProductsFromSupabase = async () => {
  if (!isSupabaseCatalogConfigured) return []
  // Product images used to be stored as large base64 values in Postgres. Keep
  // catalog reads small; new images are served from Supabase Storage instead.
  const rows = await fetchRows('products', `select=${PRODUCT_COLUMNS}&published=eq.true&order=created_at.desc`)
  return rows.map((row) => ({
    id: Number(row.id),
    name: row.name || '',
    nameBn: row.name_bn || '',
    brand: row.brand || '',
    price: Number(row.price || 0),
    oldPrice: row.old_price == null ? null : Number(row.old_price),
    rating: Number(row.rating || 0),
    ratingCount: Number(row.rating_count || 0),
    sale: Boolean(row.sale),
    inStock: Number(row.stock || 0) > 0,
    stock: Number(row.stock || 0),
    sold: Number(row.sold || 0),
    category: row.category || '',
    categoryName: row.category_name || '',
    tags: Array.isArray(row.tags) ? row.tags : [],
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
    description: row.description || '',
    descriptionBn: row.description_bn || '',
    specs: row.specs || {},
    image: row.image_url || '',
    images: Array.isArray(row.image_urls) ? row.image_urls : [],
    showInNewArrivals: Boolean(row.show_in_new_arrivals),
    showInTrending: Boolean(row.show_in_trending),
    showInBestSelling: Boolean(row.show_in_best_selling),
    showInFeaturedCollections: Boolean(row.show_in_featured_collections),
  }))
}

export const fetchPublishedCategoriesFromSupabase = async () => {
  if (!isSupabaseCatalogConfigured) return []
  const rows = await fetchRows('categories', 'select=*&active=eq.true&order=sort_order.asc')
  return rows.map((row) => ({
    slug: row.slug || '',
    name: row.name || '',
    nameBn: row.name_bn || '',
    image: row.image || '',
    active: Boolean(row.active),
    order: Number(row.sort_order || 0),
  }))
}

export const fetchPublishedCollectionsFromSupabase = async () => {
  if (!isSupabaseCatalogConfigured) return []
  const rows = await fetchRows('featured_collections', 'select=*&active=eq.true&order=sort_order.asc')
  return rows.map((row) => ({
    id: row.id || '',
    slug: row.slug || '',
    title: row.title || '',
    titleBn: row.title_bn || '',
    subtitle: row.subtitle || '',
    subtitleBn: row.subtitle_bn || '',
    image: row.image || '',
    active: Boolean(row.active),
  }))
}
