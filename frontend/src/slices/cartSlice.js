import { createSlice } from '@reduxjs/toolkit'
import { getProductById } from '../data/products'

const loadCart = () => {
  for (const storage of [localStorage, sessionStorage]) {
    try {
      const saved = storage.getItem('cart')
      if (!saved) continue
      const parsed = JSON.parse(saved)
      if (!Array.isArray(parsed)) continue
      return parsed.map((item) => {
        const fresh = getProductById(item.id)
        return fresh ? { ...fresh, qty: Number(item.qty) || 1 } : item
      })
    } catch {
      // Try the other storage location if one is unavailable or malformed.
    }
  }
  return []
}

const toStoredCartItem = ({ id, name, nameBn, brand, price, image, qty }) => ({
  id,
  name,
  nameBn: nameBn || '',
  brand: brand || '',
  price: Number(price) || 0,
  image: typeof image === 'string' && !image.startsWith('data:') && image.length < 1500 ? image : '',
  qty: Math.max(1, Number(qty) || 1),
})

const saveCart = (items) => {
  if (!items.length) {
    try { localStorage.removeItem('cart') } catch { /* storage may be unavailable */ }
    try { sessionStorage.removeItem('cart') } catch { /* storage may be unavailable */ }
    return
  }

  const serialized = JSON.stringify(items.map(toStoredCartItem))
  try {
    localStorage.setItem('cart', serialized)
    try { sessionStorage.removeItem('cart') } catch { /* ignore */ }
  } catch {
    try { sessionStorage.setItem('cart', serialized) } catch { /* Keep the in-memory cart usable. */ }
  }
}

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: loadCart() },
  reducers: {
    addToCart: (state, action) => {
      const product = action.payload
      const existing = state.items.find((item) => item.id === product.id)
      if (existing) {
        existing.qty += 1
      } else {
        state.items.push({ ...product, qty: 1 })
      }
      saveCart(state.items)
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((item) => item.id !== action.payload)
      saveCart(state.items)
    },
    updateQty: (state, action) => {
      const { id, qty } = action.payload
      const item = state.items.find((i) => i.id === id)
      if (item) {
        item.qty = Math.max(1, qty)
      }
      saveCart(state.items)
    },
    clearCart: (state) => {
      state.items = []
      saveCart(state.items)
    },
  },
})

export const { addToCart, removeFromCart, updateQty, clearCart } = cartSlice.actions

export const selectCartItems = (state) => state.cart.items
export const selectCartCount = (state) =>
  state.cart.items.reduce((sum, item) => sum + item.qty, 0)
export const selectCartTotal = (state) =>
  state.cart.items.reduce((sum, item) => sum + item.price * item.qty, 0)

export default cartSlice.reducer
