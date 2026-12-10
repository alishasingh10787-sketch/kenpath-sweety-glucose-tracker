import { createSlice } from '@reduxjs/toolkit'
import { clearAuth, logoutFinished } from './authSlice'

const initialState = {
  items: [],
  unreadCount: 0,
  loading: false,
}

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    fetchNotificationsRequest(state) {
      state.loading = true
    },
    fetchNotificationsSuccess(state, action) {
      state.items = action.payload.items || []
      state.unreadCount = action.payload.unreadCount || 0
      state.loading = false
    },
    fetchNotificationsFailure(state) {
      state.loading = false
    },
    markNotificationReadRequest() {},
    markAllNotificationsReadRequest() {},
  },
  extraReducers: (builder) => {
    builder.addCase(clearAuth, () => initialState)
    builder.addCase(logoutFinished, () => initialState)
  },
})

export const {
  fetchNotificationsRequest,
  fetchNotificationsSuccess,
  fetchNotificationsFailure,
  markNotificationReadRequest,
  markAllNotificationsReadRequest,
} = notificationsSlice.actions

export default notificationsSlice.reducer
