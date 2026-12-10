import { createSlice } from '@reduxjs/toolkit'
import { UserRole } from '../constants/roles'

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

function persistAuth(state) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      user: state.user,
      accessToken: state.accessToken,
      refreshToken: state.refreshToken,
    }),
  )
}

const stored = loadStoredAuth()

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: stored.user,
    accessToken: stored.accessToken,
    refreshToken: stored.refreshToken,
    status: 'idle',
    error: '',
    redirectTo: null,
  },
  reducers: {
    loginRequest(state) {
      state.status = 'loading'
      state.error = ''
      state.redirectTo = null
    },
    registerRequest(state) {
      state.status = 'loading'
      state.error = ''
      state.redirectTo = null
    },
    logoutRequest(state) {
      state.status = 'loading'
    },
    authSuccess(state, action) {
      state.user = action.payload.user
      state.accessToken = action.payload.accessToken
      state.refreshToken = action.payload.refreshToken
      state.status = 'succeeded'
      state.error = ''
      state.redirectTo =
        action.payload.user?.role === UserRole.DOCTOR ? '/doctor' : '/readings'
      persistAuth(state)
    },
    authFailure(state, action) {
      state.status = 'failed'
      state.error = action.payload
    },
    logoutFinished(state) {
      state.user = null
      state.accessToken = null
      state.refreshToken = null
      state.status = 'idle'
      state.error = ''
      state.redirectTo = null
      localStorage.removeItem(STORAGE_KEY)
    },
    clearAuthError(state) {
      state.error = ''
      if (state.status === 'failed') state.status = 'idle'
    },
    consumeRedirect(state) {
      state.redirectTo = null
      state.status = 'idle'
    },
    setAuth(state, action) {
      state.user = action.payload.user
      state.accessToken = action.payload.accessToken
      state.refreshToken = action.payload.refreshToken
      persistAuth(state)
    },
    clearAuth(state) {
      state.user = null
      state.accessToken = null
      state.refreshToken = null
      state.status = 'idle'
      state.error = ''
      state.redirectTo = null
      localStorage.removeItem(STORAGE_KEY)
    },
  },
})

export const {
  loginRequest,
  registerRequest,
  logoutRequest,
  authSuccess,
  authFailure,
  logoutFinished,
  clearAuthError,
  consumeRedirect,
  setAuth,
  clearAuth,
} = authSlice.actions

export default authSlice.reducer
