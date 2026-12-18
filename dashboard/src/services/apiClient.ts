import type { ApiLogEntry, BackendConfig } from '../types/admin'

/**
 * Storage keys shared with /frontend so edits in Local Demo Mode
 * remain compatible with the existing FunGearBD storefront localStorage keys.
 */
export const STORAGE_KEYS = {
  ORDERS: 'orders',
  USERS: 'fg_users',
  COUPONS: 'fg_coupons',
  REVIEWS: 'fg_reviews',
  QUESTIONS: 'fg_questions',
  BANNERS: 'fg_banners',
  SETTINGS: 'fg_site_settings',
  PRODUCT_OVERRIDES: 'fg_product_overrides',
  CATEGORY_OVERRIDES: 'fg_category_overrides',
  PRODUCTS_FULL: 'fg_admin_products',
  CATEGORIES_FULL: 'fg_admin_categories',
  COLLECTIONS: 'fg_collections',
  PROMO_BANNER: 'fg_promo_banner',
  TRUST_FEATURES: 'fg_trust_features',
  TESTIMONIALS: 'fg_testimonials',
  BLOGS: 'fg_blogs',
  FAQS: 'fg_faqs',
  PAGES: 'fg_pages',
  BACKEND_CONFIG: 'fg_admin_backend_config',
  API_LOGS: 'fg_admin_api_logs',
  ADMIN_ACCOUNTS: 'fg_admin_accounts',
  ADMIN_SESSION: 'fg_admin_session',
  ADMIN_IMPERSONATOR: 'fg_admin_impersonator',
} as const

export const DEFAULT_BACKEND_CONFIG: BackendConfig = {
  mode: 'demo',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  authToken: '',
  storefrontUrl: import.meta.env.VITE_STOREFRONT_URL || 'http://localhost:5173',
}

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore quota errors
  }
}

export function getBackendConfig(): BackendConfig {
  return {
    ...DEFAULT_BACKEND_CONFIG,
    ...readStorage<Partial<BackendConfig>>(STORAGE_KEYS.BACKEND_CONFIG, {}),
  }
}

export function saveBackendConfig(config: BackendConfig): BackendConfig {
  writeStorage(STORAGE_KEYS.BACKEND_CONFIG, config)
  return config
}

type LogListener = (entry: ApiLogEntry) => void
const listeners = new Set<LogListener>()

export function subscribeApiLogs(listener: LogListener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function recordLog(entry: ApiLogEntry): void {
  const existing = readStorage<ApiLogEntry[]>(STORAGE_KEYS.API_LOGS, [])
  const next = [entry, ...existing].slice(0, 60)
  writeStorage(STORAGE_KEYS.API_LOGS, next)
  listeners.forEach((fn) => fn(entry))
}

export function getStoredApiLogs(): ApiLogEntry[] {
  return readStorage<ApiLogEntry[]>(STORAGE_KEYS.API_LOGS, [])
}

export function clearStoredApiLogs(): void {
  writeStorage(STORAGE_KEYS.API_LOGS, [])
}

export interface ApiDispatchOptions<T> {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  endpoint: string
  payload?: unknown
  localHandler: () => T
}

/**
 * Dispatches an admin action.
 * - In 'api' mode: sends real HTTP JSON request to `${apiBaseUrl}${endpoint}`,
 *   then updates local state via localHandler.
 * - In 'demo' mode: executes localHandler (localStorage) immediately and logs
 *   the exact REST method, endpoint, and JSON payload for backend integration.
 */
export async function dispatchAdminRequest<T>({
  method,
  endpoint,
  payload,
  localHandler,
}: ApiDispatchOptions<T>): Promise<T> {
  const cfg = getBackendConfig()
  const timestamp = new Date().toISOString()

  if (cfg.mode === 'api') {
    const cleanBase = cfg.apiBaseUrl.replace(/\/+$/, '')
    const url = `${cleanBase}${endpoint}`
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }
    if (cfg.authToken.trim()) {
      headers.Authorization = `Bearer ${cfg.authToken.trim()}`
    }

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 8000)

    try {
      const response = await fetch(url, {
        method,
        headers,
        body: payload !== undefined && method !== 'GET' ? JSON.stringify(payload) : undefined,
        signal: controller.signal,
      })

      if (!response.ok) {
        const text = await response.text().catch(() => '')
        const errMessage = text || `HTTP ${response.status} ${response.statusText}`
        recordLog({
          id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp,
          method,
          endpoint,
          mode: 'api',
          status: 'error',
          statusCode: response.status,
          payload,
          error: errMessage,
        })
        throw new Error(errMessage)
      }

      let remoteData: T | null = null
      const contentType = response.headers.get('content-type') || ''
      if (contentType.includes('application/json')) {
        remoteData = (await response.json()) as T
      }

      const localResult = localHandler()
      recordLog({
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp,
        method,
        endpoint,
        mode: 'api',
        status: 'ok',
        statusCode: response.status,
        payload,
      })
      return remoteData ?? localResult
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Network request failed'
      recordLog({
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp,
        method,
        endpoint,
        mode: 'api',
        status: 'error',
        statusCode: 0,
        payload,
        error: message,
      })
      throw error
    } finally {
      clearTimeout(timer)
    }
  }

  // Local Demo Mode: persist in localStorage + emit exact backend payload log
  const result = localHandler()
  if (method !== 'GET') {
    recordLog({
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp,
      method,
      endpoint,
      mode: 'demo',
      status: 'ok',
      statusCode: 200,
      payload,
    })
  }
  return result
}

export async function testBackendConnection(apiBaseUrl: string, authToken: string): Promise<{ ok: boolean; status: number; message: string }> {
  const cleanBase = apiBaseUrl.replace(/\/+$/, '')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 5000)
  try {
    const headers: Record<string, string> = {}
    if (authToken.trim()) {
      headers.Authorization = `Bearer ${authToken.trim()}`
    }
    const res = await fetch(`${cleanBase}/health`, { headers, signal: controller.signal })
    return {
      ok: res.ok,
      status: res.status,
      message: res.ok ? `Connected (${res.status} OK)` : `Server responded with ${res.status}`,
    }
  } catch (err) {
    return {
      ok: false,
      status: 0,
      message: err instanceof Error ? err.message : 'Unable to reach backend server',
    }
  } finally {
    clearTimeout(timer)
  }
}
