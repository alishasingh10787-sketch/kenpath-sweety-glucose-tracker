import { createSlice } from '@reduxjs/toolkit'

const STORAGE_KEY = 'sweetyAuth'

function loadStoredAuth() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (stored?.user && stored?.accessToken && stored?.refreshToken) {
      return stored
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY)
  }

  return { user: null, accessToken: null, refreshToken: null }
}

const authSlice = createSlice({
  name: 'auth',
  initialState: loadStoredAuth(),
  reducers: {
    setAuth(state, action) {
      state.user = action.payload.user
      state.accessToken = action.payload.accessToken
      state.refreshToken = action.payload.refreshToken
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          user: state.user,
          accessToken: state.accessToken,
          refreshToken: state.refreshToken,
        }),
      )
    },
    clearAuth(state) {
      state.user = null
      state.accessToken = null
      state.refreshToken = null
      localStorage.removeItem(STORAGE_KEY)
    },
  },
})

export const { setAuth, clearAuth } = authSlice.actions
export default authSlice.reducer
