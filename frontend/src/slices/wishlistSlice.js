import { createSlice } from '@reduxjs/toolkit'
import { getProductById } from '../data/products'

const loadWishlist = () => {
  for (const storage of [localStorage, sessionStorage]) {
    try {
      const saved = storage.getItem('wishlist')
      if (!saved) continue
      const parsed = JSON.parse(saved)
      if (!Array.isArray(parsed)) continue
      return parsed.map((item) => getProductById(item.id) || item)
    } catch {
      // Try the other storage location if one is unavailable or malformed.
    }
  }
  return []
}

const saveWishlist = (items) => {
  if (!items.length) {
    try { localStorage.removeItem('wishlist') } catch { /* storage may be unavailable */ }
    try { sessionStorage.removeItem('wishlist') } catch { /* storage may be unavailable */ }
    return
  }
  const serialized = JSON.stringify(items.map((item) => ({ id: item.id })))
  try {
    localStorage.setItem('wishlist', serialized)
    try { sessionStorage.removeItem('wishlist') } catch { /* ignore */ }
  } catch {
    try { sessionStorage.setItem('wishlist', serialized) } catch { /* Keep the in-memory wishlist usable. */ }
  }
}

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: { items: loadWishlist() },
  reducers: {
    toggleWishlist: (state, action) => {
      const product = action.payload
      const index = state.items.findIndex((item) => item.id === product.id)
      if (index >= 0) {
        state.items.splice(index, 1)
      } else {
        state.items.push(product)
      }
      saveWishlist(state.items)
    },
    removeFromWishlist: (state, action) => {
      state.items = state.items.filter((item) => item.id !== action.payload)
      saveWishlist(state.items)
    },
  },
})

export const { toggleWishlist, removeFromWishlist } = wishlistSlice.actions

export const selectWishlistItems = (state) => state.wishlist.items
export const selectWishlistCount = (state) => state.wishlist.items.length
export const selectIsInWishlist = (id) => (state) =>
  state.wishlist.items.some((item) => item.id === id)

export default wishlistSlice.reducer
