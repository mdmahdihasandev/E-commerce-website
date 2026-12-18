import type { AdminAccount, BlogPost, Category, Coupon, Customer, FaqItem, FeaturedCollection, HeroBanner, Order, OrderStatus, PaymentStatus, Product, ProductQuestion, Review, ReviewStatus, StaticPagesConfig, StoreSettings, Testimonial, TrustFeature, PromoBannerConfig } from '../types/admin'

export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '') || ''
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || ''
export const SUPABASE_ACCESS_TOKEN_KEY = 'fg_supabase_access_token'
export const OWNER_EMAIL = 't.chiknisunny@gmail.com'

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)
const PRODUCT_COLUMNS = 'id,name,name_bn,brand,price,old_price,rating,rating_count,sale,stock,sold,category,category_name,tags,highlights,description,description_bn,specs,image_url,image_urls,show_in_new_arrivals,show_in_trending,show_in_best_selling,show_in_featured_collections,published'
const PRODUCT_IMAGE_BUCKET = 'storefront-media'

export function getSupabaseAccessToken(): string {
  try {
    return localStorage.getItem(SUPABASE_ACCESS_TOKEN_KEY) || ''
  } catch {
    return ''
  }
}

function headers(accessToken = ''): HeadersInit {
  return {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${accessToken || SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
  }
}

export async function signInStoreOwner(email: string, password: string): Promise<string> {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured. Add the Supabase URL and publishable key to the dashboard environment.')

  const response = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
  })
  const result = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(result.msg || result.message || result.error_description || 'Supabase sign-in failed. Check the account password and email confirmation.')
  if (result.user?.email?.toLowerCase() !== email.trim().toLowerCase()) throw new Error('Supabase returned a different account than the one entered.')
  return result.access_token as string
}

export async function requestDashboardPasswordRecovery(email: string): Promise<void> {
  if (!isSupabaseConfigured) throw new Error('Supabase Auth is not configured.')
  const response = await fetch(`${SUPABASE_URL}/auth/v1/recover`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ email: email.trim().toLowerCase() }),
    signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) {
    const result = await response.json().catch(() => ({}))
    throw new Error(result.message || result.msg || 'Could not send a password reset email.')
  }
}

export async function createSupabaseAdminAuthUser(email: string, password: string): Promise<void> {
  const response = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    signal: AbortSignal.timeout(15000),
  })
  if (!response.ok) {
    const result = await response.json().catch(() => ({}))
    const message = result.message || result.msg || result.error_description || 'Could not create the Supabase Auth account.'
    if (/already registered|already been registered|user already exists/i.test(message)) {
      throw new Error('This email already has a Supabase Auth account. Use a new email, or have that admin reset their password before assigning access.')
    }
    throw new Error(message)
  }
  // Dashboard permissions are saved separately with the owner token. The
  // password is sent directly to Supabase Auth and is never stored here.
}

export async function verifyStoreOwnerSession(token: string): Promise<string | null> {
  if (!isSupabaseConfigured || !token) return null
  try {
    const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: headers(token) })
    if (!response.ok) return null
    const user = await response.json()
    const email = String(user.email || '').toLowerCase()
    if (email === OWNER_EMAIL) return email
    const rows = await catalogRequest(`store_admin_roles?select=email,status&email=eq.${encodeURIComponent(email)}&status=eq.active&limit=1`, {}, token)
    return rows.length ? email : null
  } catch {
    return null
  }
}

function fromRow(row: Record<string, unknown>): Product {
  return {
    id: Number(row.id),
    name: String(row.name || ''),
    nameBn: String(row.name_bn || ''),
    brand: String(row.brand || ''),
    price: Number(row.price || 0),
    oldPrice: row.old_price == null ? null : Number(row.old_price),
    rating: Number(row.rating || 0),
    ratingCount: Number(row.rating_count || 0),
    sale: Boolean(row.sale),
    inStock: Number(row.stock || 0) > 0,
    stock: Number(row.stock || 0),
    sold: Number(row.sold || 0),
    category: String(row.category || ''),
    categoryName: String(row.category_name || ''),
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
    highlights: Array.isArray(row.highlights) ? row.highlights.map(String) : [],
    description: String(row.description || ''),
    descriptionBn: String(row.description_bn || ''),
    specs: (row.specs && typeof row.specs === 'object' ? row.specs : {}) as Record<string, string>,
    image: String(row.image_url || ''),
    images: Array.isArray(row.image_urls) ? row.image_urls.map(String) : [],
    showInNewArrivals: Boolean(row.show_in_new_arrivals),
    showInTrending: Boolean(row.show_in_trending),
    showInBestSelling: Boolean(row.show_in_best_selling),
    showInFeaturedCollections: Boolean(row.show_in_featured_collections),
  }
}

function toRow(product: Partial<Product>): Record<string, unknown> {
  const fields: Array<[keyof Product, string, (value: unknown) => unknown]> = [
    ['name', 'name', (value) => value],
    ['nameBn', 'name_bn', (value) => value || ''],
    ['brand', 'brand', (value) => value || ''],
    ['price', 'price', (value) => Number(value || 0)],
    ['oldPrice', 'old_price', (value) => value ?? null],
    ['rating', 'rating', (value) => Number(value || 0)],
    ['ratingCount', 'rating_count', (value) => Number(value || 0)],
    ['sale', 'sale', (value) => Boolean(value)],
    ['stock', 'stock', (value) => Number(value || 0)],
    ['sold', 'sold', (value) => Number(value || 0)],
    ['category', 'category', (value) => value || ''],
    ['categoryName', 'category_name', (value) => value || ''],
    ['tags', 'tags', (value) => value || []],
    ['highlights', 'highlights', (value) => value || []],
    ['description', 'description', (value) => value || ''],
    ['descriptionBn', 'description_bn', (value) => value || ''],
    ['specs', 'specs', (value) => value || {}],
    ['image', 'image_url', (value) => value || ''],
    ['images', 'image_urls', (value) => value || []],
    ['showInNewArrivals', 'show_in_new_arrivals', (value) => Boolean(value)],
    ['showInTrending', 'show_in_trending', (value) => Boolean(value)],
    ['showInBestSelling', 'show_in_best_selling', (value) => Boolean(value)],
    ['showInFeaturedCollections', 'show_in_featured_collections', (value) => Boolean(value)],
  ]
  const row = Object.fromEntries(fields
    .filter(([key]) => Object.prototype.hasOwnProperty.call(product, key)
      && !((key === 'image' && !product.image) || (key === 'images' && !product.images?.length)))
    .map(([key, column, convert]) => [column, convert(product[key])]))
  if (Object.prototype.hasOwnProperty.call(product, 'name')) row.published = true
  return row
}

async function uploadProductImages(product: Partial<Product>, token: string): Promise<Partial<Product>> {
  const uploaded = new Map<string, Promise<string>>()
  const upload = async (value: string): Promise<string> => {
    if (!value.startsWith('data:')) return value
    let pending = uploaded.get(value)
    if (!pending) {
      pending = (async () => {
        const blob = await (await fetch(value)).blob()
        if (!blob.type.startsWith('image/')) throw new Error('Product image must be a valid image file.')
        if (blob.size > 5 * 1024 * 1024) throw new Error('Product image must be 5 MB or smaller after optimization.')
        const extension = blob.type === 'image/jpeg' ? 'jpg' : blob.type.split('/')[1]?.replace('svg+xml', 'svg') || 'webp'
        const path = `products/${crypto.randomUUID()}.${extension}`
        const response = await fetch(`${SUPABASE_URL}/storage/v1/object/${PRODUCT_IMAGE_BUCKET}/${path}`, {
          method: 'POST',
          headers: { ...headers(token), 'Content-Type': blob.type, 'x-upsert': 'true' },
          body: blob,
          signal: AbortSignal.timeout(30_000),
        })
        if (!response.ok) throw new Error((await response.text().catch(() => '')) || 'Could not upload the product image to Supabase Storage.')
        return `${SUPABASE_URL}/storage/v1/object/public/${PRODUCT_IMAGE_BUCKET}/${path}`
      })()
      uploaded.set(value, pending)
    }
    return pending
  }
  const next = { ...product }
  if (product.image) next.image = await upload(product.image)
  if (product.images?.length) next.images = await Promise.all(product.images.map(upload))
  return next
}

async function catalogRequest(path: string, init: RequestInit = {}, token = ''): Promise<Record<string, unknown>[]> {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: { ...headers(token), Prefer: 'return=representation', ...init.headers },
    signal: init.signal || AbortSignal.timeout(8000),
  })
  if (!response.ok) {
    const message = await response.text().catch(() => '')
    throw new Error(message || `Supabase request failed (${response.status})`)
  }
  if (response.status === 204) return []
  const body = await response.text()
  return body ? JSON.parse(body) as Record<string, unknown>[] : []
}

export async function fetchPublishedSupabaseProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured) return []
  const rows = await catalogRequest(`products?select=${PRODUCT_COLUMNS}&published=eq.true&order=created_at.desc`)
  return rows.map(fromRow)
}

export async function fetchAdminSupabaseProducts(token: string): Promise<Product[]> {
  const rows = await catalogRequest(`products?select=${PRODUCT_COLUMNS}&order=created_at.desc`, {}, token)
  return rows.map(fromRow)
}

export async function createSupabaseProduct(product: Omit<Product, 'id'>, token: string): Promise<Product> {
  const withStorageImages = await uploadProductImages(product, token)
  const [row] = await catalogRequest('products', {
    method: 'POST',
    body: JSON.stringify(toRow(withStorageImages)),
    signal: AbortSignal.timeout(30_000),
  }, token)
  return fromRow(row)
}

export async function updateSupabaseProduct(id: number, patch: Partial<Product>, token: string): Promise<Product> {
  const withStorageImages = await uploadProductImages(patch, token)
  const [row] = await catalogRequest(`products?id=eq.${id}`, {
    method: 'PATCH',
    body: JSON.stringify(toRow(withStorageImages)),
    signal: AbortSignal.timeout(30_000),
  }, token)
  if (!row) throw new Error('Product was not found in Supabase.')
  return fromRow(row)
}

export async function deleteSupabaseProduct(id: number, token: string): Promise<void> {
  await catalogRequest(`products?id=eq.${id}`, { method: 'DELETE' }, token)
}

function fromCategoryRow(row: Record<string, unknown>): Category {
  return {
    slug: String(row.slug || ''),
    name: String(row.name || ''),
    nameBn: String(row.name_bn || ''),
    image: String(row.image || ''),
    active: Boolean(row.active),
    order: Number(row.sort_order || 0),
  }
}

function toCategoryRow(category: Category): Record<string, unknown> {
  return {
    slug: category.slug,
    name: category.name,
    name_bn: category.nameBn || '',
    image: category.image || '',
    active: category.active,
    sort_order: category.order,
  }
}

function fromCollectionRow(row: Record<string, unknown>): FeaturedCollection {
  return {
    id: String(row.id || ''),
    slug: String(row.slug || ''),
    title: String(row.title || ''),
    titleBn: String(row.title_bn || ''),
    subtitle: String(row.subtitle || ''),
    subtitleBn: String(row.subtitle_bn || ''),
    image: String(row.image || ''),
    active: Boolean(row.active),
  }
}

function toCollectionRow(collection: FeaturedCollection, order: number): Record<string, unknown> {
  return {
    id: collection.id,
    slug: collection.slug,
    title: collection.title,
    title_bn: collection.titleBn || '',
    subtitle: collection.subtitle || '',
    subtitle_bn: collection.subtitleBn || '',
    image: collection.image || '',
    active: collection.active,
    sort_order: order,
  }
}

export async function fetchAdminSupabaseCategories(token: string): Promise<Category[]> {
  const rows = await catalogRequest('categories?select=*&order=sort_order.asc', {}, token)
  return rows.map(fromCategoryRow)
}

export async function fetchPublishedSupabaseCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured) return []
  const rows = await catalogRequest('categories?select=*&active=eq.true&order=sort_order.asc')
  return rows.map(fromCategoryRow)
}

export async function saveSupabaseCategory(category: Category, token: string): Promise<Category> {
  const [row] = await catalogRequest('categories?on_conflict=slug', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
    body: JSON.stringify(toCategoryRow(category)),
  }, token)
  return fromCategoryRow(row)
}

export async function deleteSupabaseCategory(slug: string, token: string): Promise<void> {
  await catalogRequest(`categories?slug=eq.${encodeURIComponent(slug)}`, { method: 'DELETE' }, token)
}

export async function fetchAdminSupabaseCollections(token: string): Promise<FeaturedCollection[]> {
  const rows = await catalogRequest('featured_collections?select=*&order=sort_order.asc', {}, token)
  return rows.map(fromCollectionRow)
}

export async function fetchPublishedSupabaseCollections(): Promise<FeaturedCollection[]> {
  if (!isSupabaseConfigured) return []
  const rows = await catalogRequest('featured_collections?select=*&active=eq.true&order=sort_order.asc')
  return rows.map(fromCollectionRow)
}

export async function saveSupabaseCollections(collections: FeaturedCollection[], token: string): Promise<FeaturedCollection[]> {
  const existing = await fetchAdminSupabaseCollections(token)
  const keep = new Set(collections.map((collection) => collection.id))
  const removed = existing.filter((collection) => !keep.has(collection.id))
  if (collections.length) {
    await catalogRequest('featured_collections?on_conflict=id', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
      body: JSON.stringify(collections.map(toCollectionRow)),
    }, token)
  }
  await Promise.all(removed.map((collection) =>
    catalogRequest(`featured_collections?id=eq.${encodeURIComponent(collection.id)}`, { method: 'DELETE' }, token)
  ))
  return collections
}

const fromOrderRow = (row: Record<string, unknown>): Order => ({
  id: String(row.id), userId: row.user_id == null ? null : String(row.user_id),
  customerName: String(row.customer_name || ''), customerEmail: String(row.customer_email || ''),
  createdAt: String(row.created_at || ''), date: new Date(String(row.created_at || '')).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
  status: String(row.status || 'Pending') as OrderStatus, trackingNumber: String(row.tracking_number || ''),
  items: Array.isArray(row.items) ? row.items as Order['items'] : [], subtotal: Number(row.subtotal || 0), discount: Number(row.discount || 0),
  couponCode: String(row.coupon_code || ''), shippingFee: Number(row.shipping_fee || 0), total: Number(row.total || 0),
  payment: String(row.payment || 'cod'), paymentStatus: String(row.payment_status || 'Pending') as PaymentStatus,
  transactionId: row.transaction_id == null ? undefined : String(row.transaction_id),
  paymentSender: row.payment_sender == null ? String((row.shipping as Record<string, unknown> | null)?.paymentSender || '') || undefined : String(row.payment_sender),
  shipping: (row.shipping || {}) as Order['shipping'], timeline: Array.isArray(row.timeline) ? row.timeline as Order['timeline'] : [],
})

export async function fetchAdminSupabaseOrders(token: string): Promise<Order[]> {
  const rows = await catalogRequest('rpc/get_admin_store_orders', { method: 'POST', body: '{}' }, token)
  return rows.map(fromOrderRow)
}

export async function updateSupabaseOrder(id: string, patch: { status?: OrderStatus; paymentStatus?: PaymentStatus; trackingNumber?: string; note?: string }, current: Order[], token: string): Promise<Order[]> {
  const order = current.find((entry) => entry.id === id)
  if (!order) throw new Error('Order was not found in Supabase.')
  const status = patch.status ?? order.status
  const timeline = [...(order.timeline || [])]
  if (patch.status && patch.status !== order.status) timeline.push({ status, date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }), note: patch.note?.trim() || `Order status updated to ${status}.` })
  else if (patch.note?.trim()) timeline.push({ status, date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }), note: patch.note.trim() })
  const values: Record<string, unknown> = { timeline }
  if (patch.status) values.status = patch.status
  if (patch.paymentStatus) values.payment_status = patch.paymentStatus
  if (patch.trackingNumber) values.tracking_number = patch.trackingNumber
  await catalogRequest(`store_orders?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(values) }, token)
  return current.map((entry) => entry.id === id ? { ...entry, ...patch, status, timeline } : entry)
}

export async function createSupabaseManualOrder(order: Order, token: string): Promise<Order> {
  const [row] = await catalogRequest('store_orders', {
    method: 'POST',
    body: JSON.stringify({
      id: order.id,
      user_id: order.userId || null,
      customer_name: order.customerName,
      customer_email: order.customerEmail,
      created_at: order.createdAt,
      status: order.status,
      tracking_number: order.trackingNumber,
      items: order.items,
      subtotal: order.subtotal,
      discount: order.discount,
      coupon_code: order.couponCode || '',
      shipping_fee: order.shippingFee,
      total: order.total,
      payment: order.payment,
      payment_status: order.paymentStatus,
      transaction_id: order.transactionId || null,
      payment_sender: order.paymentSender || null,
      shipping: order.shipping,
      timeline: order.timeline,
    }),
    signal: AbortSignal.timeout(15000),
  }, token)
  return row ? fromOrderRow(row) : order
}

const bannerToRow = (banner: HeroBanner, sortOrder: number) => ({
  id: banner.id, placement: banner.placement, eyebrow: banner.eyebrow, eyebrow_bn: banner.eyebrowBn || '',
  title: banner.title, title_bn: banner.titleBn || '', highlight: banner.highlight, highlight_bn: banner.highlightBn || '',
  subtitle: banner.subtitle, subtitle_bn: banner.subtitleBn || '', cta_label: banner.ctaLabel, cta_label_bn: banner.ctaLabelBn || '',
  cta_to: banner.ctaTo, secondary_label: banner.secondaryLabel, secondary_label_bn: banner.secondaryLabelBn || '',
  secondary_to: banner.secondaryTo, image: banner.image, active: banner.active, sort_order: sortOrder,
})
const fromBannerRow = (row: Record<string, unknown>): HeroBanner => ({
  id: String(row.id || ''), placement: 'hero', eyebrow: String(row.eyebrow || ''), eyebrowBn: String(row.eyebrow_bn || ''),
  title: String(row.title || ''), titleBn: String(row.title_bn || ''), highlight: String(row.highlight || ''), highlightBn: String(row.highlight_bn || ''),
  subtitle: String(row.subtitle || ''), subtitleBn: String(row.subtitle_bn || ''), ctaLabel: String(row.cta_label || ''), ctaLabelBn: String(row.cta_label_bn || ''),
  ctaTo: String(row.cta_to || '/'), secondaryLabel: String(row.secondary_label || ''), secondaryLabelBn: String(row.secondary_label_bn || ''),
  secondaryTo: String(row.secondary_to || '/'), image: String(row.image || ''), active: Boolean(row.active),
})
export async function fetchAdminSupabaseBanners(token: string): Promise<HeroBanner[]> {
  return (await catalogRequest('hero_banners?select=*&order=sort_order.asc', {}, token)).map(fromBannerRow)
}
export async function fetchPublishedSupabaseBanners(): Promise<HeroBanner[]> {
  if (!isSupabaseConfigured) return []
  return (await catalogRequest('hero_banners?select=*&active=eq.true&order=sort_order.asc')).map(fromBannerRow)
}
export async function saveSupabaseBanners(banners: HeroBanner[], token: string): Promise<HeroBanner[]> {
  const old = await fetchAdminSupabaseBanners(token)
  if (banners.length) await catalogRequest('hero_banners?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=representation' }, body: JSON.stringify(banners.map(bannerToRow)) }, token)
  const keep = new Set(banners.map((banner) => banner.id))
  await Promise.all(old.filter((banner) => !keep.has(banner.id)).map((banner) => catalogRequest(`hero_banners?id=eq.${encodeURIComponent(banner.id)}`, { method: 'DELETE' }, token)))
  return banners
}

const fromReviewRow = (row: Record<string, unknown>): Review => ({ id: String(row.id), productId: Number(row.product_id), productName: String(row.product_name || ''), customerName: String(row.customer_name || ''), customerEmail: String(row.customer_email || ''), rating: Number(row.rating || 0), title: String(row.title || ''), body: String(row.body || ''), status: String(row.status || 'pending') as ReviewStatus, createdAt: String(row.created_at || '') })
const fromQuestionRow = (row: Record<string, unknown>): ProductQuestion => ({ id: String(row.id), productId: Number(row.product_id), productName: String(row.product_name || ''), customerName: String(row.customer_name || ''), customerEmail: String(row.customer_email || ''), question: String(row.question || ''), answer: String(row.answer || ''), createdAt: String(row.created_at || ''), answeredAt: row.answered_at == null ? undefined : String(row.answered_at) })
export async function fetchAdminSupabaseReviews(token: string): Promise<Review[]> { return (await catalogRequest('product_reviews?select=*&order=created_at.desc', {}, token)).map(fromReviewRow) }
export async function fetchAdminSupabaseQuestions(token: string): Promise<ProductQuestion[]> { return (await catalogRequest('product_questions?select=*&order=created_at.desc', {}, token)).map(fromQuestionRow) }
export async function updateSupabaseReview(id: string, status: ReviewStatus, token: string): Promise<void> { await catalogRequest(`product_reviews?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ status }) }, token) }
export async function deleteSupabaseReview(id: string, token: string): Promise<void> { await catalogRequest(`product_reviews?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' }, token) }
export async function answerSupabaseQuestion(id: string, answer: string, token: string): Promise<void> { await catalogRequest(`product_questions?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ answer: answer.trim(), answered_at: new Date().toISOString() }) }, token) }
export async function deleteSupabaseQuestion(id: string, token: string): Promise<void> { await catalogRequest(`product_questions?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' }, token) }

const fromCouponRow = (row: Record<string, unknown>): Coupon => ({ id: String(row.id), code: String(row.code || ''), type: row.type === 'percent' ? 'percent' : 'fixed', value: Number(row.value || 0), minOrder: Number(row.min_order || 0), maxUses: Number(row.max_uses || 0), usedCount: Number(row.used_count || 0), expiresAt: row.expires_at == null ? '' : String(row.expires_at), active: Boolean(row.active), description: String(row.description || '') })
const toCouponRow = (c: Coupon) => ({ id: c.id, code: c.code.trim().toUpperCase(), type: c.type, value: c.value, min_order: c.minOrder, max_uses: c.maxUses, used_count: c.usedCount, expires_at: c.expiresAt || null, active: c.active, description: c.description })
export async function fetchAdminSupabaseCoupons(token: string): Promise<Coupon[]> { return (await catalogRequest('store_coupons?select=*&order=updated_at.desc', {}, token)).map(fromCouponRow) }
export async function fetchPublishedSupabaseCoupons(): Promise<Coupon[]> { if (!isSupabaseConfigured) return []; return (await catalogRequest('store_coupons?select=*&active=eq.true&order=updated_at.desc')).map(fromCouponRow) }
export async function saveSupabaseCoupon(coupon: Coupon, token: string): Promise<Coupon> { const [row] = await catalogRequest('store_coupons?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=representation' }, body: JSON.stringify(toCouponRow(coupon)) }, token); return fromCouponRow(row) }
export async function deleteSupabaseCoupon(id: string, token: string): Promise<void> { await catalogRequest(`store_coupons?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' }, token) }

const fromBlogRow = (r: Record<string, unknown>): BlogPost => ({ id: Number(r.id), title: String(r.title || ''), category: String(r.category || ''), author: String(r.author || ''), readTime: String(r.read_time || ''), date: String(r.published_date || ''), comments: Number(r.comments || 0), image: String(r.image || ''), description: String(r.description || ''), content: String(r.content || ''), published: Boolean(r.published) })
const toBlogRow = (b: BlogPost) => ({ id: b.id, title: b.title, category: b.category, author: b.author, read_time: b.readTime, published_date: b.date, comments: b.comments, image: b.image, description: b.description, content: b.content, published: b.published })
export async function fetchAdminSupabaseBlogs(token: string): Promise<BlogPost[]> { return (await catalogRequest('store_blogs?select=*&order=id.desc', {}, token)).map(fromBlogRow) }
export async function fetchPublishedSupabaseBlogs(): Promise<BlogPost[]> { if (!isSupabaseConfigured) return []; return (await catalogRequest('store_blogs?select=*&published=eq.true&order=id.desc')).map(fromBlogRow) }
export async function saveSupabaseBlog(blog: BlogPost, token: string): Promise<BlogPost> { const [row] = await catalogRequest('store_blogs?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=representation' }, body: JSON.stringify(toBlogRow(blog)) }, token); return fromBlogRow(row) }
export async function deleteSupabaseBlog(id: number, token: string): Promise<void> { await catalogRequest(`store_blogs?id=eq.${id}`, { method: 'DELETE' }, token) }

const fromFaqRow = (r: Record<string, unknown>): FaqItem => ({ id: String(r.id), question: String(r.question || ''), answer: String(r.answer || ''), questionBn: String(r.question_bn || ''), answerBn: String(r.answer_bn || ''), active: Boolean(r.active) })
const toFaqRow = (f: FaqItem, order: number) => ({ id: f.id, question: f.question, answer: f.answer, question_bn: f.questionBn || '', answer_bn: f.answerBn || '', active: f.active, sort_order: order })
export async function fetchAdminSupabaseFaqs(token: string): Promise<FaqItem[]> { return (await catalogRequest('store_faqs?select=*&order=sort_order.asc', {}, token)).map(fromFaqRow) }
export async function fetchPublishedSupabaseFaqs(): Promise<FaqItem[]> { if (!isSupabaseConfigured) return []; return (await catalogRequest('store_faqs?select=*&active=eq.true&order=sort_order.asc')).map(fromFaqRow) }
export async function saveSupabaseFaqs(faqs: FaqItem[], token: string): Promise<FaqItem[]> { const existing = await fetchAdminSupabaseFaqs(token); if (faqs.length) await catalogRequest('store_faqs?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(faqs.map(toFaqRow)) }, token); const keep = new Set(faqs.map(f => f.id)); await Promise.all(existing.filter(f => !keep.has(f.id)).map(f => catalogRequest(`store_faqs?id=eq.${encodeURIComponent(f.id)}`, { method: 'DELETE' }, token))); return faqs }

export async function fetchSiteContent<T>(key: string, fallback: T, token = ''): Promise<T> { const rows = await catalogRequest(`site_content?select=value&key=eq.${encodeURIComponent(key)}&limit=1`, {}, token); return (rows[0]?.value as T | undefined) ?? fallback }
export async function saveSiteContent<T>(key: string, value: T, token: string): Promise<T> { await catalogRequest('site_content?on_conflict=key', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ key, value }) }, token); return value }

const fromCustomerRow = (r: Record<string, unknown>): Customer => {
  const rawAddresses = Array.isArray(r.addresses) ? r.addresses : []
  const addresses = rawAddresses.map((value, index) => {
    const address = value && typeof value === 'object' ? value as Record<string, unknown> : {}
    const fullName = `${String(address.firstName || '')} ${String(address.lastName || '')}`.trim()
    return {
      id: String(address.id || `${r.id}-${index}`),
      label: String(address.label || 'Delivery'),
      fullName: fullName || String(r.name || ''),
      phone: String(address.phone || r.phone || ''),
      address: String(address.address || ''),
      area: String(address.area || ''),
      city: String(address.city || ''),
      postalCode: String(address.postalCode || ''),
      isDefault: index === 0,
    }
  })
  return {
    id: String(r.id), name: String(r.name || ''), email: String(r.email || ''), phone: String(r.phone || ''),
    role: 'customer', status: r.status === 'blocked' ? 'blocked' : 'active', joinedAt: String(r.joined_at || ''), addresses,
  }
}
export async function fetchAdminSupabaseCustomers(token: string): Promise<Customer[]> { return (await catalogRequest('store_customers?select=*&order=joined_at.desc', {}, token)).map(fromCustomerRow) }
export async function updateSupabaseCustomerStatus(id: string, status: 'active' | 'blocked', token: string): Promise<void> { await catalogRequest(`store_customers?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ status }) }, token) }

const adminRoleFromRow = (r: Record<string, unknown>): AdminAccount => ({ id: String(r.email), name: String(r.name || ''), email: String(r.email || ''), password: '', role: 'sub', status: r.status === 'disabled' ? 'disabled' : 'active', permissions: (r.permissions || {}) as AdminAccount['permissions'], createdAt: String(r.created_at || '') })
export async function fetchAdminSupabaseRoles(token: string): Promise<AdminAccount[]> { return (await catalogRequest('store_admin_roles?select=*&order=created_at.asc', {}, token)).map(adminRoleFromRow) }
export async function saveSupabaseAdminRole(admin: AdminAccount, token: string): Promise<AdminAccount> { const [row] = await catalogRequest('store_admin_roles?on_conflict=email', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=representation' }, body: JSON.stringify({ email: admin.email.trim().toLowerCase(), name: admin.name, status: admin.status, permissions: admin.permissions }) }, token); return adminRoleFromRow(row) }
export async function deleteSupabaseAdminRole(email: string, token: string): Promise<void> { await catalogRequest(`store_admin_roles?email=eq.${encodeURIComponent(email.toLowerCase())}`, { method: 'DELETE' }, token) }

export const fetchAdminSupabaseSettings = (token: string) => fetchSiteContent<StoreSettings>('settings', {} as StoreSettings, token)
export const saveAdminSupabaseSettings = (value: StoreSettings, token: string) => saveSiteContent('settings', value, token)
export const fetchAdminSupabasePromo = (token: string) => fetchSiteContent<PromoBannerConfig>('promo_banner', {} as PromoBannerConfig, token)
export const saveAdminSupabasePromo = (value: PromoBannerConfig, token: string) => saveSiteContent('promo_banner', value, token)
export const fetchAdminSupabaseTrustFeatures = (token: string) => fetchSiteContent<TrustFeature[]>('trust_features', [], token)
export const saveAdminSupabaseTrustFeatures = (value: TrustFeature[], token: string) => saveSiteContent('trust_features', value, token)
export const fetchAdminSupabaseTestimonials = (token: string) => fetchSiteContent<Testimonial[]>('testimonials', [], token)
export const saveAdminSupabaseTestimonials = (value: Testimonial[], token: string) => saveSiteContent('testimonials', value, token)
export const fetchAdminSupabasePages = (token: string) => fetchSiteContent<StaticPagesConfig>('page_content', {} as StaticPagesConfig, token)
export const saveAdminSupabasePages = (value: StaticPagesConfig, token: string) => saveSiteContent('page_content', value, token)
