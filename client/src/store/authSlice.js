import { createSlice } from '@reduxjs/toolkit'
import { UserRole } from '../constants/roles'
import {
  clearAuthStorage,
  getStoredUser,
  readAuthStorage,
  saveAuthStorage,
} from '../utils/authStorage'

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: getStoredUser(),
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
      saveAuthStorage({
        user: action.payload.user,
        accessToken: action.payload.accessToken,
        refreshToken: action.payload.refreshToken,
      })
      state.user = action.payload.user
      state.status = 'succeeded'
      state.error = ''
      state.redirectTo =
        action.payload.user?.role === UserRole.DOCTOR ? '/doctor' : '/readings'
    },
    authFailure(state, action) {
      state.status = 'failed'
      state.error = action.payload
    },
    logoutFinished(state) {
      state.user = null
      state.status = 'idle'
      state.error = ''
      state.redirectTo = null
      clearAuthStorage()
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
      const stored = readAuthStorage()
      saveAuthStorage({
        user: action.payload.user || stored.user,
        accessToken: action.payload.accessToken,
        refreshToken: action.payload.refreshToken,
      })
      state.user = action.payload.user || stored.user || state.user
    },
    clearAuth(state) {
      state.user = null
      state.status = 'idle'
      state.error = ''
      state.redirectTo = null
      clearAuthStorage()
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
