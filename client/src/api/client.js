import axios from 'axios'
import { store } from '../store'
import { clearAuth, setAuth } from '../store/authSlice'

const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { Accept: 'application/json' },
})

export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

function getStoredAuth() {
  try {
    return JSON.parse(localStorage.getItem('sweetyAuth')) || {}
  } catch {
    return {}
  }
}

function isCanceled(error) {
  return (
    axios.isCancel(error) ||
    error?.code === 'ERR_CANCELED' ||
    error?.name === 'CanceledError' ||
    error?.name === 'AbortError'
  )
}

function toAbortError(error) {
  const abortError = new Error(error?.message || 'Request aborted')
  abortError.name = 'AbortError'
  return abortError
}

function responseMessage(data, status) {
  if (data && typeof data === 'object' && data.message) return data.message
  if (typeof data === 'string' && data) return data
  return `Request failed with status ${status}.`
}

function expireSession() {
  store.dispatch(clearAuth())
  if (window.location.pathname !== '/session-expired') {
    window.location.assign('/session-expired')
  }
}

function handleNetworkFailure() {
  if (window.location.pathname !== '/api-error') {
    window.location.assign('/api-error')
  }
}

let refreshInFlight = null

async function refreshSession() {
  if (refreshInFlight) return refreshInFlight

  refreshInFlight = (async () => {
    const currentAuth = store.getState().auth
    const refreshToken = currentAuth.refreshToken || getStoredAuth().refreshToken
    if (!refreshToken) throw new ApiError('Your session has expired.', 401)

    try {
      const response = await api.post('/auth/refresh', { refreshToken })
      const data = response.data

      if (!data?.accessToken) {
        throw new ApiError(
          data?.message || 'Your session has expired.',
          response.status,
          data,
        )
      }

      store.dispatch(
        setAuth({
          user: data.user || currentAuth.user || getStoredAuth().user,
          accessToken: data.accessToken,
          refreshToken: data.refreshToken || refreshToken,
        }),
      )

      return data.accessToken
    } catch (error) {
      if (isCanceled(error)) throw toAbortError(error)
      if (error instanceof ApiError) throw error
      if (!error.response) {
        handleNetworkFailure()
        throw new ApiError('Unable to reach the Sweety API.')
      }

      const data = error.response.data
      throw new ApiError(
        data?.message || 'Your session has expired.',
        error.response.status,
        data,
      )
    }
  })().finally(() => {
    refreshInFlight = null
  })

  return refreshInFlight
}

export async function apiRequest(
  path,
  { method = 'GET', body, headers = {}, auth = true, retry = true, signal } = {},
) {
  const token = store.getState().auth.accessToken || getStoredAuth().accessToken
  const requestHeaders = { ...headers }

  if (auth && token) requestHeaders.Authorization = `Bearer ${token}`

  try {
    const response = await api.request({
      url: path,
      method,
      data: body,
      headers: requestHeaders,
      signal,
    })

    return response.status === 204 ? null : response.data
  } catch (error) {
    if (isCanceled(error)) throw toAbortError(error)

    if (error.response?.status === 401 && auth && retry) {
      try {
        const accessToken = await refreshSession()
        return apiRequest(path, {
          method,
          body,
          headers: { ...headers, Authorization: `Bearer ${accessToken}` },
          auth,
          retry: false,
          signal,
        })
      } catch (refreshError) {
        if (refreshError.name === 'AbortError') throw refreshError
        if (
          refreshError instanceof ApiError &&
          refreshError.message === 'Unable to reach the Sweety API.'
        ) {
          throw refreshError
        }
        expireSession()
        throw refreshError
      }
    }

    if (!error.response) {
      handleNetworkFailure()
      throw new ApiError('Unable to reach the Sweety API.')
    }

    throw new ApiError(
      responseMessage(error.response.data, error.response.status),
      error.response.status,
      error.response.data,
    )
  }
}

export const authApi = {
  register: (body) => apiRequest('/auth/register', { method: 'POST', body, auth: false }),
  login: (body) => apiRequest('/auth/login', { method: 'POST', body, auth: false }),
  logout: (refreshToken) =>
    apiRequest('/auth/logout', { method: 'POST', body: { refreshToken }, retry: false }),
  me: () => apiRequest('/auth/me'),
}

export const readingsApi = {
  list: ({ page = 1, limit = 10, date, signal } = {}) => {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) })
    if (date) params.set('date', date)
    return apiRequest(`/readings?${params}`, { signal })
  },
  get: (id, signal) => apiRequest(`/readings/${encodeURIComponent(id)}`, { signal }),
  create: (body) => apiRequest('/readings', { method: 'POST', body }),
  update: (id, body) =>
    apiRequest(`/readings/${encodeURIComponent(id)}`, { method: 'PUT', body }),
  remove: (id) => apiRequest(`/readings/${encodeURIComponent(id)}`, { method: 'DELETE' }),
}

export const reportsApi = {
  get: ({ type, date, signal }) => {
    const params = new URLSearchParams({ type, date })
    return apiRequest(`/reports?${params}`, { signal })
  },
}

export const doctorApi = {
  patients: (signal) => apiRequest('/doctor/patients', { signal }),
  assignPatient: (email) =>
    apiRequest('/doctor/patients', { method: 'POST', body: { email } }),
  report: ({ patientId, type, date, signal }) => {
    const params = new URLSearchParams({ type, date })
    return apiRequest(
      `/doctor/patients/${encodeURIComponent(patientId)}/reports?${params}`,
      { signal },
    )
  },
}

export const notificationsApi = {
  list: () => apiRequest('/notifications'),
  markRead: (id) =>
    apiRequest(`/notifications/${encodeURIComponent(id)}/read`, { method: 'PATCH' }),
  markAllRead: () => apiRequest('/notifications/read-all', { method: 'POST' }),
}
