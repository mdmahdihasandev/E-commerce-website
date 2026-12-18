import { configureStore } from '@reduxjs/toolkit'
import cartReducer from './slices/cartSlice'
import wishlistReducer from './slices/wishlistSlice'
import authReducer from './slices/authSlice'
import orderReducer from './slices/orderSlice'
import appSettingsReducer from './slices/appSettingsSlice'
import productReducer from './slices/productSlice'
import storeDataReducer from './slices/storeDataSlice'

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    wishlist: wishlistReducer,
    auth: authReducer,
    orders: orderReducer,
    appSettings: appSettingsReducer,
    products: productReducer,
    storeData: storeDataReducer,
  },
})
