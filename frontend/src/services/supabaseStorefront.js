const url = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '')
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
export const isStorefrontSupabaseConfigured = Boolean(url && key)

const request = async (table, query = '', init = {}) => {
  const response = await fetch(`${url}/rest/v1/${table}${query ? `?${query}` : ''}`, {
    ...init,
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=representation', ...init.headers },
    cache: 'no-store',
    signal: init.signal || AbortSignal.timeout(12000),
  })
  if (!response.ok) throw new Error((await response.text().catch(() => '')) || `Supabase request failed (${response.status})`)
  if (response.status === 204) return []
  const body = await response.text()
  return body ? JSON.parse(body) : []
}

const reviewFromRow = (row) => ({
  id: row.id, productId: Number(row.product_id), productName: row.product_name || '', customerName: row.customer_name || '',
  customerEmail: '', rating: Number(row.rating || 0), title: row.title || '', body: row.body || '', status: row.status || 'pending', createdAt: row.created_at,
})
const questionFromRow = (row) => ({
  id: row.id, productId: Number(row.product_id), productName: row.product_name || '', customerName: row.customer_name || '',
  customerEmail: '', question: row.question || '', answer: row.answer || '', createdAt: row.created_at, answeredAt: row.answered_at || undefined,
})
const bannerFromRow = (row) => ({
  id: row.id, placement: 'hero', eyebrow: row.eyebrow || '', eyebrowBn: row.eyebrow_bn || '', title: row.title || '', titleBn: row.title_bn || '',
  highlight: row.highlight || '', highlightBn: row.highlight_bn || '', subtitle: row.subtitle || '', subtitleBn: row.subtitle_bn || '',
  ctaLabel: row.cta_label || '', ctaLabelBn: row.cta_label_bn || '', ctaTo: row.cta_to || '/', secondaryLabel: row.secondary_label || '',
  secondaryLabelBn: row.secondary_label_bn || '', secondaryTo: row.secondary_to || '/', image: row.image || '', active: Boolean(row.active),
})

const couponFromRow = (row) => ({
  id: String(row.id), code: String(row.code || ''), type: row.type === 'percent' ? 'percent' : 'fixed',
  value: Number(row.value || 0), minOrder: Number(row.min_order || 0), maxUses: Number(row.max_uses || 0),
  usedCount: Number(row.used_count || 0), expiresAt: row.expires_at || '', active: Boolean(row.active), description: row.description || '',
})
const blogFromRow = (row) => ({
  id: Number(row.id), title: row.title || '', category: row.category || '', author: row.author || '', readTime: row.read_time || '',
  date: row.published_date || '', comments: Number(row.comments || 0), image: row.image || '', description: row.description || '',
  content: row.content || '', published: Boolean(row.published),
})
const faqFromRow = (row) => ({
  id: row.id, question: row.question || '', answer: row.answer || '', questionBn: row.question_bn || '',
  answerBn: row.answer_bn || '', active: Boolean(row.active),
})

export async function fetchStorefrontContent() {
  if (!isStorefrontSupabaseConfigured) return { banners: [], reviews: [], questions: [] }
  const response = await fetch(`${url}/rest/v1/rpc/get_storefront_content`, {
    method: 'POST', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: '{}', cache: 'no-store', signal: AbortSignal.timeout(10000),
  })
  if (!response.ok) throw new Error((await response.text().catch(() => '')) || `Supabase content request failed (${response.status})`)
  const data = await response.json()
  const content = {
    banners: (data.banners || []).map(bannerFromRow),
    reviews: (data.reviews || []).map(reviewFromRow),
    questions: (data.questions || []).map(questionFromRow),
    coupons: (data.coupons || []).map(couponFromRow),
    blogs: (data.blogs || []).map(blogFromRow),
    faqs: (data.faqs || []).map(faqFromRow),
    siteContent: data.site_content || {},
  }
  try { localStorage.setItem('fg_storefront_content_cache_v1', JSON.stringify(content)) } catch { /* keep network data usable */ }
  return content
}

export async function submitStoreReview(review) {
  if (!isStorefrontSupabaseConfigured) return
  await request('product_reviews', '', { method: 'POST', body: JSON.stringify({
    id: `rev-${crypto.randomUUID()}`, product_id: Number(review.productId), product_name: review.productName || '',
    customer_name: review.customerName || 'Customer', customer_email: review.customerEmail || '', rating: Math.min(5, Math.max(1, Number(review.rating) || 5)),
    title: review.title || '', body: review.body || '', status: 'pending',
  }), headers: { Prefer: 'return=minimal' } })
}
export async function submitStoreQuestion(question) {
  if (!isStorefrontSupabaseConfigured) return
  await request('product_questions', '', { method: 'POST', body: JSON.stringify({
    id: `qna-${crypto.randomUUID()}`, product_id: Number(question.productId), product_name: question.productName || '',
    customer_name: question.customerName || 'Customer', customer_email: question.customerEmail || '', question: question.question || '', answer: '',
  }), headers: { Prefer: 'return=minimal' } })
}
export async function submitStoreOrder(order) {
  if (!isStorefrontSupabaseConfigured) throw new Error('Checkout is not connected to Supabase. Please contact the store and try again later.')
  await request('store_orders', '', { method: 'POST', body: JSON.stringify({
    id: order.id, user_id: order.userId || null, customer_name: order.customerName, customer_email: order.customerEmail,
    created_at: order.createdAt, status: 'Pending', tracking_number: order.trackingNumber,
    items: order.items, subtotal: order.subtotal, discount: order.discount, coupon_code: order.couponCode || '',
    shipping_fee: order.shippingFee, total: order.total, payment: order.payment,
    payment_status: 'Pending', transaction_id: order.transactionId || null, payment_sender: order.paymentSender || null, shipping: order.shipping, timeline: order.timeline,
  }), headers: { Prefer: 'return=minimal' } })
}
