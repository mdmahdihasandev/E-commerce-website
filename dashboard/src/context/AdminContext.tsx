import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { adminApi, bootstrapAllStoreData } from '../services/adminApi'
import {
  getSupabaseAccessToken,
  isSupabaseConfigured,
  signInStoreOwner,
  SUPABASE_ACCESS_TOKEN_KEY,
  verifyStoreOwnerSession,
} from '../services/supabaseProducts'
import {
  clearStoredApiLogs,
  getBackendConfig,
  getStoredApiLogs,
  readStorage,
  saveBackendConfig,
  STORAGE_KEYS,
  subscribeApiLogs,
  writeStorage,
} from '../services/apiClient'
import type {
  AdminAccount,
  AdminAccountStatus,
  AdminPermissions,
  AdminSectionKey,
  ApiLogEntry,
  BackendConfig,
  BlogPost,
  Category,
  Coupon,
  Customer,
  FaqItem,
  FeaturedCollection,
  HeroBanner,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductQuestion,
  PromoBannerConfig,
  Review,
  ReviewStatus,
  StaticPagesConfig,
  StoreSettings,
  Testimonial,
  TrustFeature,
} from '../types/admin'

export interface ToastMessage {
  id: string
  type: 'success' | 'error' | 'info'
  title: string
  detail?: string
}

export interface OrderSummaryStats {
  total: number
  pending: number
  processing: number
  shipped: number
  delivered: number
  cancelled: number
  grossRevenue: number
  paidRevenue: number
  pendingCollection: number
  averageOrderValue: number
}

interface AdminContextValue {
  orders: Order[]
  orderStats: OrderSummaryStats
  products: Product[]
  categories: Category[]
  collections: FeaturedCollection[]
  banners: HeroBanner[]
  promoBanner: PromoBannerConfig
  trustFeatures: TrustFeature[]
  testimonials: Testimonial[]
  coupons: Coupon[]
  reviews: Review[]
  questions: ProductQuestion[]
  blogs: BlogPost[]
  faqs: FaqItem[]
  pages: StaticPagesConfig
  customers: Customer[]
  settings: StoreSettings
  backendConfig: BackendConfig
  apiLogs: ApiLogEntry[]
  inspectorOpen: boolean
  setInspectorOpen: (open: boolean) => void
  toasts: ToastMessage[]
  dismissToast: (id: string) => void
  notify: (type: ToastMessage['type'], title: string, detail?: string) => void

  // Auth & access control
  admins: AdminAccount[]
  currentAdmin: AdminAccount | null
  isSuperAdmin: boolean
  impersonator: AdminAccount | null
  isImpersonating: boolean
  permissionFor: (section: AdminSectionKey) => AdminPermissions[AdminSectionKey]
  canView: (section: AdminSectionKey) => boolean
  canEdit: (section: AdminSectionKey) => boolean
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  logout: () => void
  switchAdmin: (id: string) => void
  returnToImpersonator: () => void
  saveAdmin: (admin: AdminAccount, isNew: boolean) => Promise<void>
  deleteAdmin: (id: string) => Promise<void>
  updateAdminStatus: (id: string, status: AdminAccountStatus) => Promise<void>

  // Actions
  updateOrder: (
    id: string,
    patch: { status?: OrderStatus; paymentStatus?: PaymentStatus; trackingNumber?: string; note?: string }
  ) => Promise<void>
  createOrder: (order: Order) => Promise<void>
  createProduct: (product: Omit<Product, 'id'>) => Promise<void>
  updateProduct: (id: number, patch: Partial<Product>) => Promise<void>
  deleteProduct: (id: number) => Promise<void>
  saveCategory: (category: Category, isNew: boolean) => Promise<void>
  deleteCategory: (slug: string) => Promise<void>
  saveCollections: (collections: FeaturedCollection[]) => Promise<void>
  saveBanners: (banners: HeroBanner[], endpointSuffix?: string) => Promise<void>
  savePromoBanner: (promo: PromoBannerConfig) => Promise<void>
  saveTrustFeatures: (features: TrustFeature[]) => Promise<void>
  saveTestimonials: (testimonials: Testimonial[]) => Promise<void>
  saveCoupon: (coupon: Coupon, isNew: boolean) => Promise<void>
  deleteCoupon: (id: string) => Promise<void>
  updateReviewStatus: (id: string, status: ReviewStatus) => Promise<void>
  deleteReview: (id: string) => Promise<void>
  answerQuestion: (id: string, answer: string) => Promise<void>
  deleteQuestion: (id: string) => Promise<void>
  saveBlog: (post: BlogPost, isNew: boolean) => Promise<void>
  deleteBlog: (id: number) => Promise<void>
  saveFaqs: (faqs: FaqItem[]) => Promise<void>
  savePages: (pages: StaticPagesConfig, sectionKey: keyof StaticPagesConfig) => Promise<void>
  updateCustomerStatus: (id: string, status: 'active' | 'blocked') => Promise<void>
  saveSettings: (settings: StoreSettings) => Promise<void>
  updateBackendConfig: (config: BackendConfig) => void
  clearLogs: () => void
  resetDemoData: () => void
}

const AdminContext = createContext<AdminContextValue | null>(null)

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => bootstrapAllStoreData(), [])

  const [orders, setOrders] = useState<Order[]>(isSupabaseConfigured ? [] : initial.orders)
  const [products, setProducts] = useState<Product[]>(isSupabaseConfigured ? [] : initial.products)
  const [categories, setCategories] = useState<Category[]>(isSupabaseConfigured ? [] : initial.categories)
  const [collections, setCollections] = useState<FeaturedCollection[]>(isSupabaseConfigured ? [] : initial.collections)
  const [banners, setBanners] = useState<HeroBanner[]>(isSupabaseConfigured ? [] : initial.banners)
  const [promoBanner, setPromoBanner] = useState<PromoBannerConfig>(initial.promoBanner)
  const [trustFeatures, setTrustFeatures] = useState<TrustFeature[]>(initial.trustFeatures)
  const [testimonials, setTestimonials] = useState<Testimonial[]>(initial.testimonials)
  const [coupons, setCoupons] = useState<Coupon[]>(isSupabaseConfigured ? [] : initial.coupons)
  const [reviews, setReviews] = useState<Review[]>(isSupabaseConfigured ? [] : initial.reviews)
  const [questions, setQuestions] = useState<ProductQuestion[]>(isSupabaseConfigured ? [] : initial.questions)
  const [blogs, setBlogs] = useState<BlogPost[]>(isSupabaseConfigured ? [] : initial.blogs)
  const [faqs, setFaqs] = useState<FaqItem[]>(isSupabaseConfigured ? [] : initial.faqs)
  const [pages, setPages] = useState<StaticPagesConfig>(initial.pages)
  const [customers, setCustomers] = useState<Customer[]>(isSupabaseConfigured ? [] : initial.customers)
  const [settings, setSettings] = useState<StoreSettings>(initial.settings)
  const [admins, setAdmins] = useState<AdminAccount[]>(isSupabaseConfigured ? initial.admins.filter((admin) => admin.role === 'super') : initial.admins)
  const [sessionAdminId, setSessionAdminId] = useState<string | null>(() =>
    isSupabaseConfigured ? null : readStorage<string | null>(STORAGE_KEYS.ADMIN_SESSION, null)
  )
  const [impersonatorId, setImpersonatorId] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.ADMIN_IMPERSONATOR, null)
  )

  const currentAdmin = useMemo(
    () => admins.find((a) => a.id === sessionAdminId) ?? null,
    [admins, sessionAdminId]
  )
  const impersonator = useMemo(
    () => admins.find((a) => a.id === impersonatorId) ?? null,
    [admins, impersonatorId]
  )
  const isSuperAdmin = currentAdmin?.role === 'super'
  const isImpersonating = Boolean(impersonator && impersonator.id !== currentAdmin?.id)

  const permissionFor = useCallback(
    (section: AdminSectionKey): AdminPermissions[AdminSectionKey] => {
      if (!currentAdmin || currentAdmin.status !== 'active') return 'none'
      if (currentAdmin.role === 'super') return 'edit'
      if (section === 'admins') return 'none'
      return currentAdmin.permissions[section] ?? 'none'
    },
    [currentAdmin]
  )

  const canView = useCallback((section: AdminSectionKey) => permissionFor(section) !== 'none', [permissionFor])
  const canEdit = useCallback((section: AdminSectionKey) => permissionFor(section) === 'edit', [permissionFor])

  const [backendConfig, setBackendConfig] = useState<BackendConfig>(() => getBackendConfig())
  const [apiLogs, setApiLogs] = useState<ApiLogEntry[]>(() => getStoredApiLogs())
  const [inspectorOpen, setInspectorOpen] = useState(false)
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  useEffect(() => {
    return subscribeApiLogs((entry) => {
      setApiLogs((prev) => [entry, ...prev].slice(0, 60))
    })
  }, [])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const notify = useCallback(
    (type: ToastMessage['type'], title: string, detail?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`
      setToasts((prev) => [...prev, { id, type, title, detail }])
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, 4200)
    },
    []
  )

  // Keep one slow Supabase table from blocking sign-in or all other dashboard data.
  const loadSupabaseDashboardData = useCallback(async (isActive: () => boolean = () => true) => {
    const requests: Array<[string, () => Promise<void>]> = [
      ['products', async () => setProducts(await adminApi.getSupabaseProducts())],
      ['categories', async () => setCategories(await adminApi.getSupabaseCategories())],
      ['featured collections', async () => setCollections(await adminApi.getSupabaseCollections())],
      ['orders', async () => setOrders(await adminApi.getSupabaseOrders())],
      ['hero banners', async () => setBanners(await adminApi.getSupabaseBanners())],
      ['reviews', async () => setReviews(await adminApi.getSupabaseReviews())],
      ['product questions', async () => setQuestions(await adminApi.getSupabaseQuestions())],
      ['customers', async () => setCustomers(await adminApi.getSupabaseCustomers())],
      ['coupons', async () => setCoupons(await adminApi.getSupabaseCoupons())],
      ['blog posts', async () => setBlogs(await adminApi.getSupabaseBlogs())],
      ['FAQs', async () => setFaqs(await adminApi.getSupabaseFaqs())],
      ['static pages', async () => {
        const remote = await adminApi.getSupabasePages()
        if (Object.keys(remote || {}).length) setPages({ ...initial.pages, ...remote })
      }],
      ['store settings', async () => {
        const remote = await adminApi.getSupabaseSettings()
        if (Object.keys(remote || {}).length) setSettings({ ...initial.settings, ...remote })
      }],
      ['promo banner', async () => {
        const remote = await adminApi.getSupabasePromo()
        if (Object.keys(remote || {}).length) setPromoBanner(remote)
      }],
      ['trust features', async () => {
        const remote = await adminApi.getSupabaseTrustFeatures()
        if (remote.length) setTrustFeatures(remote)
      }],
      ['testimonials', async () => {
        const remote = await adminApi.getSupabaseTestimonials()
        if (remote.length) setTestimonials(remote)
      }],
      ['admin roles', async () => {
        const remote = await adminApi.getSupabaseAdmins()
        setAdmins((current) => [...current.filter((admin) => admin.role === 'super'), ...remote])
      }],
    ]
    // Keep a small, rolling pool: a slow table won't hold up later sections,
    // while bounded concurrency avoids overwhelming the Supabase project.
    let nextIndex = 0
    const worker = async () => {
      while (isActive()) {
        const index = nextIndex++
        if (index >= requests.length) return
        const [label, request] = requests[index]
        try {
          await request()
        } catch (error) {
          if (isActive()) notify('error', `Could not load ${label}`, error instanceof Error ? error.message : 'Check this table and its access policies.')
        }
      }
    }
    await Promise.all(Array.from({ length: Math.min(4, requests.length) }, () => worker()))
  }, [notify, initial])

  useEffect(() => {
    if (!isSupabaseConfigured) return
    const token = getSupabaseAccessToken()
    if (!token) return
    let active = true
    void verifyStoreOwnerSession(token).then(async (email) => {
      if (!active) return
      if (!email) {
        localStorage.removeItem(SUPABASE_ACCESS_TOKEN_KEY)
        return
      }
      try {
        const roles = await adminApi.getSupabaseAdmins()
        if (!active) return
        setAdmins((current) => [...current.filter((admin) => admin.role === 'super'), ...roles])
      } catch (error) {
        if (active) notify('error', 'Could not load admin permissions', error instanceof Error ? error.message : 'Check Supabase role access.')
      }
      const sessionId = email === 't.chiknisunny@gmail.com' ? 'adm-super' : email
      setSessionAdminId(sessionId)
      writeStorage(STORAGE_KEYS.ADMIN_SESSION, sessionId)
      void loadSupabaseDashboardData(() => active)
    })
    return () => { active = false }
  }, [loadSupabaseDashboardData, notify])

  // Keep customer activity entered from the storefront visible in the admin
  // without requiring the owner to sign out or manually reload the dashboard.
  useEffect(() => {
    if (!isSupabaseConfigured || !sessionAdminId) return
    let active = true
    let refreshInProgress = false
    const refreshActivity = async () => {
      if (!active || refreshInProgress || document.visibilityState === 'hidden') return
      refreshInProgress = true
      const refreshers: Array<() => Promise<void>> = [
        async () => setOrders(await adminApi.getSupabaseOrders()),
        async () => setCustomers(await adminApi.getSupabaseCustomers()),
        async () => setReviews(await adminApi.getSupabaseReviews()),
        async () => setQuestions(await adminApi.getSupabaseQuestions()),
      ]
      try {
        await Promise.allSettled(refreshers.map(async (refresh) => {
          try {
            await refresh()
          } catch {
            // A transient read failure should not clear the last good dashboard data.
          }
        }))
      } finally {
        refreshInProgress = false
      }
    }
    const timer = window.setInterval(() => { void refreshActivity() }, 5000)
    const onVisible = () => { if (document.visibilityState === 'visible') void refreshActivity() }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      active = false
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [sessionAdminId])

  // Drop the session if the active admin was removed or disabled by the super admin.
  useEffect(() => {
    if (!sessionAdminId) return
    const match = admins.find((a) => a.id === sessionAdminId)
    if (!match || match.status !== 'active') {
      setSessionAdminId(null)
      writeStorage(STORAGE_KEYS.ADMIN_SESSION, null)
      setImpersonatorId(null)
      writeStorage(STORAGE_KEYS.ADMIN_IMPERSONATOR, null)
    }
  }, [admins, sessionAdminId])

  // Drop impersonation if the super admin that started it disappears.
  useEffect(() => {
    if (!impersonatorId) return
    const match = admins.find((a) => a.id === impersonatorId)
    if (!match || match.status !== 'active') {
      setImpersonatorId(null)
      writeStorage(STORAGE_KEYS.ADMIN_IMPERSONATOR, null)
    }
  }, [admins, impersonatorId])

  const guardEdit = useCallback(
    (section: AdminSectionKey, label: string): boolean => {
      if (currentAdmin?.role === 'super') return true
      if (permissionFor(section) === 'edit') return true
      notify('error', 'Permission denied', `Your account cannot edit ${label}.`)
      return false
    },
    [currentAdmin, permissionFor, notify]
  )

  const login = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      if (isSupabaseConfigured) {
        try {
          const token = await signInStoreOwner(email, password)
          const normalizedEmail = email.trim().toLowerCase()
          const isOwner = normalizedEmail === 't.chiknisunny@gmail.com'
          // Owner access is established by Supabase Auth itself; do not make
          // sign-in depend on a second, slower dashboard-role table request.
          if (!isOwner) {
            const roles = await adminApi.getSupabaseAdmins()
            const role = roles.find((admin) => admin.email === normalizedEmail && admin.status === 'active')
            if (!role) throw new Error('This Supabase account does not have an active dashboard role. Ask the store owner to add it first.')
            setAdmins((current) => [...current.filter((admin) => admin.role === 'super'), ...roles])
          }
          localStorage.setItem(SUPABASE_ACCESS_TOKEN_KEY, token)
          const sessionId = isOwner ? 'adm-super' : normalizedEmail
          setSessionAdminId(sessionId)
          writeStorage(STORAGE_KEYS.ADMIN_SESSION, sessionId)
          setImpersonatorId(null)
          writeStorage(STORAGE_KEYS.ADMIN_IMPERSONATOR, null)
          void loadSupabaseDashboardData()
          return { ok: true }
        } catch (error) {
          localStorage.removeItem(SUPABASE_ACCESS_TOKEN_KEY)
          return { ok: false, error: error instanceof Error ? error.message : 'Unable to sign in to Supabase.' }
        }
      }
      const normalized = email.trim().toLowerCase()
      const match = admins.find((a) => a.email.toLowerCase() === normalized)
      if (!match || match.password !== password) {
        return { ok: false, error: 'Incorrect email or password.' }
      }
      if (match.status !== 'active') {
        return { ok: false, error: 'This account has been disabled by the super admin.' }
      }
      const next = admins.map((a) =>
        a.id === match.id ? { ...a, lastLoginAt: new Date().toISOString() } : a
      )
      setAdmins(next)
      writeStorage(STORAGE_KEYS.ADMIN_ACCOUNTS, next)
      setSessionAdminId(match.id)
      writeStorage(STORAGE_KEYS.ADMIN_SESSION, match.id)
      setImpersonatorId(null)
      writeStorage(STORAGE_KEYS.ADMIN_IMPERSONATOR, null)
      return { ok: true }
    },
    [admins, loadSupabaseDashboardData]
  )

  const logout = useCallback(() => {
    setSessionAdminId(null)
    writeStorage(STORAGE_KEYS.ADMIN_SESSION, null)
    setImpersonatorId(null)
    writeStorage(STORAGE_KEYS.ADMIN_IMPERSONATOR, null)
    if (isSupabaseConfigured) localStorage.removeItem(SUPABASE_ACCESS_TOKEN_KEY)
  }, [])

  const switchAdmin = useCallback(
    (id: string) => {
      if (currentAdmin?.role !== 'super') return
      const target = admins.find((a) => a.id === id)
      if (!target || target.status !== 'active') return
      setSessionAdminId(id)
      writeStorage(STORAGE_KEYS.ADMIN_SESSION, id)
      setImpersonatorId(currentAdmin.id)
      writeStorage(STORAGE_KEYS.ADMIN_IMPERSONATOR, currentAdmin.id)
      notify('info', 'Viewing as another admin', `Now acting as ${target.name}.`)
    },
    [admins, currentAdmin, notify]
  )

  const returnToImpersonator = useCallback(() => {
    const target = admins.find((a) => a.id === impersonatorId)
    if (!target || target.status !== 'active') {
      logout()
      return
    }
    setSessionAdminId(target.id)
    writeStorage(STORAGE_KEYS.ADMIN_SESSION, target.id)
    setImpersonatorId(null)
    writeStorage(STORAGE_KEYS.ADMIN_IMPERSONATOR, null)
    notify('info', 'Returned to your account', `Back as ${target.name}.`)
  }, [admins, impersonatorId, logout, notify])

  const runAction = useCallback(
    async <T,>(fn: () => Promise<T>, successTitle: string, successDetail?: string): Promise<T | undefined> => {
      try {
        const res = await fn()
        notify(
          'success',
          successTitle,
          backendConfig.mode === 'api'
            ? `Synced with ${backendConfig.apiBaseUrl}`
            : successDetail || 'Saved locally & logged API payload'
        )
        return res
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Request failed'
        notify('error', 'Sync failed', message)
        throw err
      }
    },
    [backendConfig.apiBaseUrl, backendConfig.mode, notify]
  )

  const orderStats = useMemo<OrderSummaryStats>(() => {
    const activeOrders = orders.filter((o) => o.status !== 'Cancelled')
    const grossRevenue = activeOrders.reduce((sum, o) => sum + Number(o.total || 0), 0)
    const paidRevenue = activeOrders
      .filter((o) => o.paymentStatus === 'Paid')
      .reduce((sum, o) => sum + Number(o.total || 0), 0)
    const pendingCollection = activeOrders
      .filter((o) => o.paymentStatus === 'Pending')
      .reduce((sum, o) => sum + Number(o.total || 0), 0)

    return {
      total: orders.length,
      pending: orders.filter((o) => o.status === 'Pending').length,
      processing: orders.filter((o) => o.status === 'Processing').length,
      shipped: orders.filter((o) => o.status === 'Shipped').length,
      delivered: orders.filter((o) => o.status === 'Delivered').length,
      cancelled: orders.filter((o) => o.status === 'Cancelled').length,
      grossRevenue,
      paidRevenue,
      pendingCollection,
      averageOrderValue: activeOrders.length > 0 ? Math.round(grossRevenue / activeOrders.length) : 0,
    }
  }, [orders])

  const value: AdminContextValue = {
    orders,
    orderStats,
    products,
    categories,
    collections,
    banners,
    promoBanner,
    trustFeatures,
    testimonials,
    coupons,
    reviews,
    questions,
    blogs,
    faqs,
    pages,
    customers,
    settings,
    backendConfig,
    apiLogs,
    inspectorOpen,
    setInspectorOpen,
    toasts,
    dismissToast,
    notify,

    admins,
    currentAdmin,
    isSuperAdmin,
    impersonator,
    isImpersonating,
    permissionFor,
    canView,
    canEdit,
    login,
    logout,
    switchAdmin,
    returnToImpersonator,

    updateOrder: async (id, patch) => {
      if (!guardEdit('orders', 'orders')) return
      const next = await runAction(() => adminApi.updateOrder(id, patch, orders), `Order ${id} updated`)
      if (next) setOrders(next)
    },
    createOrder: async (order) => {
      if (!guardEdit('orders', 'orders')) return
      const next = await runAction(() => adminApi.createOrder(order, orders), `Order ${order.id} created`)
      if (next) setOrders(next)
    },
    createProduct: async (product) => {
      if (!guardEdit('products', 'products')) return
      const next = await runAction(() => adminApi.createProduct(product, products), 'Product created')
      if (next) setProducts(next)
    },
    updateProduct: async (id, patch) => {
      if (!guardEdit('products', 'products')) return
      const next = await runAction(() => adminApi.updateProduct(id, patch, products), 'Product updated')
      if (next) setProducts(next)
    },
    deleteProduct: async (id) => {
      if (!guardEdit('products', 'products')) return
      const next = await runAction(() => adminApi.deleteProduct(id, products), 'Product deleted')
      if (next) setProducts(next)
    },
    saveCategory: async (category, isNew) => {
      if (!guardEdit('categories', 'categories')) return
      const next = await runAction(
        () => adminApi.saveCategory(category, isNew, categories),
        isNew ? 'Category created' : 'Category updated'
      )
      if (next) setCategories(next)
    },
    deleteCategory: async (slug) => {
      if (!guardEdit('categories', 'categories')) return
      const next = await runAction(() => adminApi.deleteCategory(slug, categories), 'Category deleted')
      if (next) setCategories(next)
    },
    saveCollections: async (nextCols) => {
      if (!guardEdit('categories', 'collections')) return
      const next = await runAction(() => adminApi.saveCollections(nextCols), 'Collections saved')
      if (next) setCollections(next)
    },
    saveBanners: async (nextBanners, endpointSuffix) => {
      if (!guardEdit('storefront', 'banners')) return
      const next = await runAction(() => adminApi.saveBanners(nextBanners, endpointSuffix), 'Hero banners saved')
      if (next) setBanners(next)
    },
    savePromoBanner: async (nextPromo) => {
      if (!guardEdit('storefront', 'the promo banner')) return
      const next = await runAction(() => adminApi.savePromoBanner(nextPromo), 'Promo banner saved')
      if (next) setPromoBanner(next)
    },
    saveTrustFeatures: async (nextFeatures) => {
      if (!guardEdit('storefront', 'the trust strip')) return
      const next = await runAction(() => adminApi.saveTrustFeatures(nextFeatures), 'Trust strip saved')
      if (next) setTrustFeatures(next)
    },
    saveTestimonials: async (nextItems) => {
      if (!guardEdit('storefront', 'testimonials')) return
      const next = await runAction(() => adminApi.saveTestimonials(nextItems), 'Testimonials saved')
      if (next) setTestimonials(next)
    },
    saveCoupon: async (coupon, isNew) => {
      if (!guardEdit('coupons', 'coupons')) return
      const next = await runAction(
        () => adminApi.saveCoupon(coupon, isNew, coupons),
        isNew ? 'Coupon created' : 'Coupon updated'
      )
      if (next) setCoupons(next)
    },
    deleteCoupon: async (id) => {
      if (!guardEdit('coupons', 'coupons')) return
      const next = await runAction(() => adminApi.deleteCoupon(id, coupons), 'Coupon deleted')
      if (next) setCoupons(next)
    },
    updateReviewStatus: async (id, status) => {
      if (!guardEdit('reviews', 'reviews')) return
      const next = await runAction(() => adminApi.updateReviewStatus(id, status, reviews), `Review ${status}`)
      if (next) setReviews(next)
    },
    deleteReview: async (id) => {
      if (!guardEdit('reviews', 'reviews')) return
      const next = await runAction(() => adminApi.deleteReview(id, reviews), 'Review deleted')
      if (next) setReviews(next)
    },
    answerQuestion: async (id, answer) => {
      if (!guardEdit('reviews', 'customer questions')) return
      const next = await runAction(() => adminApi.answerQuestion(id, answer, questions), 'Answer published')
      if (next) setQuestions(next)
    },
    deleteQuestion: async (id) => {
      if (!guardEdit('reviews', 'customer questions')) return
      const next = await runAction(() => adminApi.deleteQuestion(id, questions), 'Question removed')
      if (next) setQuestions(next)
    },
    saveBlog: async (post, isNew) => {
      if (!guardEdit('content', 'blog posts')) return
      const next = await runAction(
        () => adminApi.saveBlog(post, isNew, blogs),
        isNew ? 'Blog post published' : 'Blog post updated'
      )
      if (next) setBlogs(next)
    },
    deleteBlog: async (id) => {
      if (!guardEdit('content', 'blog posts')) return
      const next = await runAction(() => adminApi.deleteBlog(id, blogs), 'Blog post deleted')
      if (next) setBlogs(next)
    },
    saveFaqs: async (nextFaqs) => {
      if (!guardEdit('content', 'FAQs')) return
      const next = await runAction(() => adminApi.saveFaqs(nextFaqs), 'FAQs saved')
      if (next) setFaqs(next)
    },
    savePages: async (nextPages, sectionKey) => {
      if (!guardEdit('content', 'static pages')) return
      const next = await runAction(() => adminApi.savePages(nextPages, sectionKey), 'Page content saved')
      if (next) setPages(next)
    },
    updateCustomerStatus: async (id, status) => {
      if (!guardEdit('customers', 'customers')) return
      const next = await runAction(
        () => adminApi.updateCustomerStatus(id, status, customers),
        `Customer ${status === 'blocked' ? 'suspended' : 'activated'}`
      )
      if (next) setCustomers(next)
    },
    saveSettings: async (nextSettings) => {
      if (!guardEdit('settings', 'store settings')) return
      const next = await runAction(() => adminApi.saveSettings(nextSettings), 'Store settings saved')
      if (next) setSettings(next)
    },
    saveAdmin: async (admin, isNew) => {
      if (!isSuperAdmin) {
        notify('error', 'Permission denied', 'Only the super admin can manage admin accounts.')
        return
      }
      const next = await runAction(
        () => adminApi.saveAdmin(admin, isNew, admins),
        isNew ? 'Admin account created' : 'Admin account updated'
      )
      if (next) setAdmins(next)
    },
    deleteAdmin: async (id) => {
      if (!isSuperAdmin) {
        notify('error', 'Permission denied', 'Only the super admin can manage admin accounts.')
        return
      }
      const target = admins.find((a) => a.id === id)
      if (target?.role === 'super') {
        notify('error', 'Not allowed', 'The super admin account cannot be removed.')
        return
      }
      if (id === currentAdmin?.id) {
        notify('error', 'Not allowed', 'You cannot remove the account you are signed in with.')
        return
      }
      const next = await runAction(() => adminApi.deleteAdmin(id, admins), 'Admin account removed')
      if (next) setAdmins(next)
    },
    updateAdminStatus: async (id, status) => {
      if (!isSuperAdmin) {
        notify('error', 'Permission denied', 'Only the super admin can manage admin accounts.')
        return
      }
      const target = admins.find((a) => a.id === id)
      if (target?.role === 'super') {
        notify('error', 'Not allowed', 'The super admin account cannot be disabled.')
        return
      }
      const next = await runAction(
        () => adminApi.updateAdminStatus(id, status, admins),
        status === 'disabled' ? 'Admin disabled' : 'Admin enabled'
      )
      if (next) setAdmins(next)
    },
    updateBackendConfig: (config) => {
      if (!guardEdit('settings', 'API settings')) return
      const saved = saveBackendConfig(config)
      setBackendConfig(saved)
      notify(
        'info',
        saved.mode === 'api' ? 'Switched to Live Backend API' : 'Switched to Local Demo Sync',
        saved.mode === 'api' ? saved.apiBaseUrl : 'Changes persist locally with API payload logging'
      )
    },
    clearLogs: () => {
      clearStoredApiLogs()
      setApiLogs([])
    },
    resetDemoData: () => {
      if (!isSuperAdmin) {
        notify('error', 'Permission denied', 'Only the super admin can reset demo data.')
        return
      }
      localStorage.clear()
      const fresh = bootstrapAllStoreData()
      setOrders(fresh.orders)
      setProducts(fresh.products)
      setCategories(fresh.categories)
      setCollections(fresh.collections)
      setBanners(fresh.banners)
      setPromoBanner(fresh.promoBanner)
      setTrustFeatures(fresh.trustFeatures)
      setTestimonials(fresh.testimonials)
      setCoupons(fresh.coupons)
      setReviews(fresh.reviews)
      setQuestions(fresh.questions)
      setBlogs(fresh.blogs)
      setFaqs(fresh.faqs)
      setPages(fresh.pages)
      setCustomers(fresh.customers)
      setAdmins(fresh.admins)
      setSettings(fresh.settings)
      setSessionAdminId(null)
      setImpersonatorId(null)
      setApiLogs([])
      notify('info', 'Demo data restored', 'All storefront entities reset to defaults.')
    },
  }

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
}

export function useAdmin(): AdminContextValue {
  const ctx = useContext(AdminContext)
  if (!ctx) {
    throw new Error('useAdmin must be used within AdminProvider')
  }
  return ctx
}
