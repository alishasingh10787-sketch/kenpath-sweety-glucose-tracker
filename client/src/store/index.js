import { configureStore } from '@reduxjs/toolkit'
import authReducer from './authSlice'

// Redux store = the app's shared backpack of memory
export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
})
