import { createSlice } from '@reduxjs/toolkit'
import { ensureSeededStorage, readStorage, removeStorage, STORAGE_KEYS, writeStorage } from '../services/storageService'
import { clearAuthSession } from '../services/authService'

ensureSeededStorage()

const normalizeUser = (u) => {
  if (!u) return null
  return {
    id: u.id || `usr-${u.email || 'guest'}`,
    status: u.status || 'active',
    addresses: Array.isArray(u.addresses) ? u.addresses : [],
    joinedAt: u.joinedAt || u.createdAt || new Date().toISOString(),
    ...u,
    role: 'customer',
  }
}

const loadUser = () => {
  const saved = readStorage(STORAGE_KEYS.USER, null)
  if (!saved) return null
  if (saved.role && saved.role !== 'customer') {
    removeStorage(STORAGE_KEYS.USER)
    removeStorage(STORAGE_KEYS.TOKEN)
    return null
  }
  return normalizeUser(saved)
}

const loadUsers = () =>
  readStorage(STORAGE_KEYS.USERS, [])
    .filter((u) => !u.role || u.role === 'customer')
    .map(normalizeUser)
const loadToken = () => readStorage(STORAGE_KEYS.TOKEN, null)

const syncUserEverywhere = (state, updatedUser) => {
  const normalized = normalizeUser(updatedUser)
  state.user = normalized
  writeStorage(STORAGE_KEYS.USER, normalized)
  const idx = state.users.findIndex((u) => u.id === normalized.id || u.email?.toLowerCase() === normalized.email?.toLowerCase())
  if (idx >= 0) {
    state.users[idx] = normalized
  } else {
    state.users.unshift(normalized)
  }
  writeStorage(STORAGE_KEYS.USERS, state.users)
}

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: loadUser(),
    token: loadToken(),
    users: loadUsers(),
  },
  reducers: {
    login: (state, action) => {
      const payload = action.payload?.user ? action.payload.user : action.payload
      const token = action.payload?.token || `fg_jwt_${payload?.role || 'customer'}_${Date.now()}`
      const normalized = normalizeUser(payload)
      state.user = normalized
      state.token = token
      writeStorage(STORAGE_KEYS.USER, normalized)
      writeStorage(STORAGE_KEYS.TOKEN, token)
      state.users = loadUsers()
      const exists = state.users.some((u) => u.email?.toLowerCase() === normalized.email?.toLowerCase())
      if (!exists && normalized.email) {
        state.users.unshift(normalized)
        writeStorage(STORAGE_KEYS.USERS, state.users)
      }
    },
    logout: (state) => {
      state.user = null
      state.token = null
      clearAuthSession()
      removeStorage('user')
    },
    updateProfile: (state, action) => {
      if (!state.user) return
      const prevEmail = state.user.email?.toLowerCase()
      const nextEmail = action.payload?.email?.trim().toLowerCase() || prevEmail
      if (nextEmail !== prevEmail) {
        const creds = readStorage(STORAGE_KEYS.CREDENTIALS, {})
        if (creds[prevEmail]) {
          creds[nextEmail] = creds[prevEmail]
          delete creds[prevEmail]
          writeStorage(STORAGE_KEYS.CREDENTIALS, creds)
        }
      }
      const merged = {
        ...state.user,
        ...action.payload,
        email: nextEmail,
        role: state.user.role, // prevent privilege escalation from profile edit
      }
      syncUserEverywhere(state, merged)
    },
    addAddress: (state, action) => {
      if (!state.user) return
      const current = Array.isArray(state.user.addresses) ? state.user.addresses : []
      const makeDefault = Boolean(action.payload.isDefault) || current.length === 0
      const newAddr = {
        ...action.payload,
        id: `addr-${Date.now()}`,
        isDefault: makeDefault,
      }
      const updatedAddresses = makeDefault
        ? [newAddr, ...current.map((a) => ({ ...a, isDefault: false }))]
        : [...current, newAddr]
      syncUserEverywhere(state, { ...state.user, addresses: updatedAddresses })
    },
    updateAddress: (state, action) => {
      if (!state.user) return
      const current = Array.isArray(state.user.addresses) ? state.user.addresses : []
      const makeDefault = Boolean(action.payload.isDefault)
      const updatedAddresses = current.map((a) => {
        if (a.id === action.payload.id) {
          return { ...a, ...action.payload }
        }
        return makeDefault ? { ...a, isDefault: false } : a
      })
      syncUserEverywhere(state, { ...state.user, addresses: updatedAddresses })
    },
    deleteAddress: (state, action) => {
      if (!state.user) return
      const remaining = (state.user.addresses || []).filter((a) => a.id !== action.payload)
      if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true }
      }
      syncUserEverywhere(state, { ...state.user, addresses: remaining })
    },
    setDefaultAddress: (state, action) => {
      if (!state.user) return
      const updatedAddresses = (state.user.addresses || []).map((a) => ({
        ...a,
        isDefault: a.id === action.payload,
      }))
      syncUserEverywhere(state, { ...state.user, addresses: updatedAddresses })
    },
    refreshUsers: (state) => {
      state.users = loadUsers()
    },
  },
})

export const {
  login,
  logout,
  updateProfile,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
  refreshUsers,
} = authSlice.actions

export const selectUser = (state) => state.auth.user
export const selectAuthToken = (state) => state.auth.token
export const selectIsAuthenticated = (state) => Boolean(state.auth.user && state.auth.user.status !== 'blocked')
export const selectIsCustomer = (state) => Boolean(state.auth.user && state.auth.user.role === 'customer' && state.auth.user.status !== 'blocked')
export const selectUserAddresses = (state) => state.auth.user?.addresses || []

export default authSlice.reducer
