export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled'
export type PaymentStatus = 'Pending' | 'Paid' | 'Refunded'
export type PaymentMethodId = 'cod' | 'bkash' | 'nagad' | 'bank' | 'rocket' | 'card'

export interface OrderTimelineEvent {
  status: OrderStatus
  date: string
  note: string
}

export interface OrderItem {
  id: number | string
  name: string
  brand?: string
  price: number
  qty: number
  image?: string
  sku?: string
}

export interface OrderShipping {
  firstName: string
  lastName: string
  email: string
  phone: string
  address: string
  area?: string
  city: string
  notes?: string
  payment?: string
  paymentSender?: string
}

export interface Order {
  id: string
  userId?: string | null
  customerName: string
  customerEmail: string
  createdAt: string
  date: string
  status: OrderStatus
  trackingNumber: string
  items: OrderItem[]
  subtotal: number
  discount: number
  couponCode?: string
  shippingFee: number
  total: number
  payment: PaymentMethodId | string
  paymentStatus: PaymentStatus
  transactionId?: string
  paymentSender?: string
  shipping: OrderShipping
  timeline: OrderTimelineEvent[]
}

export interface Product {
  id: number
  name: string
  nameBn?: string
  brand: string
  price: number
  oldPrice?: number | null
  rating: number
  ratingCount: number
  sale: boolean
  inStock: boolean
  stock: number
  sold: number
  category: string
  categoryName: string
  tags: string[]
  highlights: string[]
  description: string
  descriptionBn?: string
  specs: Record<string, string>
  image: string
  images: string[]
  showInNewArrivals?: boolean
  showInTrending?: boolean
  showInBestSelling?: boolean
  showInFeaturedCollections?: boolean
}

export interface Category {
  slug: string
  name: string
  nameBn?: string
  image: string
  active: boolean
  order: number
}

export interface FeaturedCollection {
  id: string
  slug: string
  title: string
  titleBn?: string
  subtitle: string
  subtitleBn?: string
  image: string
  active: boolean
}

export interface HeroBanner {
  id: string
  placement: 'hero'
  eyebrow: string
  eyebrowBn?: string
  title: string
  titleBn?: string
  highlight: string
  highlightBn?: string
  subtitle: string
  subtitleBn?: string
  ctaLabel: string
  ctaLabelBn?: string
  ctaTo: string
  secondaryLabel: string
  secondaryLabelBn?: string
  secondaryTo: string
  image: string
  active: boolean
}

export interface PromoBannerConfig {
  active: boolean
  badge: string
  headlineBefore: string
  headlineHighlight: string
  headlineAfter: string
  description: string
  targetDate: string
  ctaLabel: string
  ctaTo: string
  image: string
}

export interface TrustFeature {
  id: string
  icon: 'truck' | 'shield' | 'undo' | 'headset'
  title: string
  titleBn?: string
  description: string
  descriptionBn?: string
  active: boolean
}

export interface Testimonial {
  id: string
  name: string
  role: string
  initials: string
  rating: number
  text: string
  textBn?: string
  active: boolean
}

export interface Coupon {
  id: string
  code: string
  type: 'percent' | 'fixed'
  value: number
  minOrder: number
  maxUses: number
  usedCount: number
  expiresAt: string
  active: boolean
  description: string
}

export type ReviewStatus = 'pending' | 'approved' | 'rejected'

export interface Review {
  id: string
  productId: number
  productName: string
  customerName: string
  customerEmail: string
  rating: number
  title: string
  body: string
  status: ReviewStatus
  createdAt: string
}

export interface ProductQuestion {
  id: string
  productId: number
  productName?: string
  customerName: string
  customerEmail?: string
  question: string
  answer: string
  createdAt: string
  answeredAt?: string
}

export interface BlogPost {
  id: number
  title: string
  category: string
  author: string
  readTime: string
  date: string
  comments: number
  image: string
  description: string
  content: string
  published: boolean
}

export interface FaqItem {
  id: string
  question: string
  answer: string
  questionBn?: string
  answerBn?: string
  active: boolean
}

export interface PolicySection {
  id: string
  heading: string
  body: string[]
  list?: string[]
}

export interface StaticPagesConfig {
  about: {
    badge: string
    heroTitle: string
    heroParagraph1: string
    heroParagraph2: string
    heroImage: string
    storyTitle: string
    storyParagraph1: string
    storyParagraph2: string
    storyImage: string
    mission: string
    vision: string
    stats: Array<{ label: string; value: string }>
    whyPoints: string[]
  }
  privacyPolicy: {
    updatedAt: string
    intro: string
    sections: PolicySection[]
  }
  terms: {
    updatedAt: string
    intro: string
    sections: PolicySection[]
  }
  returnRefund: {
    updatedAt: string
    intro: string
    sections: PolicySection[]
  }
}

export interface CustomerAddress {
  id: string
  label: string
  fullName: string
  phone: string
  address: string
  area?: string
  city: string
  postalCode?: string
  isDefault?: boolean
}

export interface Customer {
  id: string
  name: string
  email: string
  phone: string
  role: 'customer' | 'admin'
  status: 'active' | 'blocked'
  bio?: string
  joinedAt: string
  addresses: CustomerAddress[]
}

export interface PaymentGatewayOption {
  id: PaymentMethodId
  name: string
  note: string
  enabled: boolean
  accountHint?: string
}

export interface StoreSettings {
  name: string
  legalName: string
  logoText: string
  logoTextAccent: string
  tagline: string
  shortDescription: string
  siteUrl: string
  announcementBar: string
  announcementActive: boolean
  maintenanceMode: boolean
  defaultCurrency: 'BDT' | 'USD'
  bdtToUsdRate: number
  contactPhone: string
  contactEmail: string
  contactAddress: string
  contactHours: string
  whatsappNumber: string
  whatsappDefaultMessage: string
  mapEmbedUrl: string
  facebook: string
  instagram: string
  youtube: string
  tiktok: string
  freeShippingThreshold: number
  flatShippingRate: number
  outsideDhakaRate: number
  taxRate: number
  paymentMethods: PaymentGatewayOption[]
}

export type SyncMode = 'demo' | 'api'

export interface BackendConfig {
  mode: SyncMode
  apiBaseUrl: string
  authToken: string
  storefrontUrl: string
}

export interface ApiLogEntry {
  id: string
  timestamp: string
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  endpoint: string
  mode: SyncMode
  status: 'ok' | 'error'
  statusCode: number
  payload?: unknown
  error?: string
}

// --- Admin accounts & role-based access control -----------------------------

export type AdminSectionKey =
  | 'overview'
  | 'orders'
  | 'customers'
  | 'products'
  | 'categories'
  | 'storefront'
  | 'content'
  | 'coupons'
  | 'reviews'
  | 'settings'
  | 'admins'

export type PermissionLevel = 'none' | 'view' | 'edit'

export type AdminRole = 'super' | 'sub'

export type AdminAccountStatus = 'active' | 'disabled'

export type AdminPermissions = Record<AdminSectionKey, PermissionLevel>

export interface AdminAccount {
  id: string
  name: string
  email: string
  password: string
  role: AdminRole
  status: AdminAccountStatus
  permissions: AdminPermissions
  createdAt: string
  lastLoginAt?: string
}
