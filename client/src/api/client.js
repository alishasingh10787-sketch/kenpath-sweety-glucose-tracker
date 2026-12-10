import { store } from '../store'
import { clearAuth, setAuth } from '../store/authSlice'

const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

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

async function parseResponse(response) {
  if (response.status === 204) return null

  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) return response.json()

  const text = await response.text()
  return text ? { message: text } : null
}

async function refreshSession() {
  const currentAuth = store.getState().auth
  const refreshToken = currentAuth.refreshToken || getStoredAuth().refreshToken
  if (!refreshToken) throw new ApiError('Your session has expired.', 401)

  const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  })
  const data = await parseResponse(response)

  if (!response.ok || !data?.accessToken) {
    throw new ApiError(data?.message || 'Your session has expired.', response.status, data)
  }

  store.dispatch(
    setAuth({
      user: currentAuth.user || getStoredAuth().user,
      accessToken: data.accessToken,
      refreshToken: data.refreshToken || refreshToken,
    }),
  )

  return data.accessToken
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

export async function apiRequest(
  path,
  { method = 'GET', body, headers = {}, auth = true, retry = true, ...options } = {},
) {
  const token = store.getState().auth.accessToken || getStoredAuth().accessToken
  const requestHeaders = { ...headers }

  if (body !== undefined) requestHeaders['Content-Type'] = 'application/json'
  if (auth && token) requestHeaders.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
      ...options,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    handleNetworkFailure()
    throw new ApiError('Unable to reach the Sweety API.')
  }

  if (response.status === 401 && auth && retry) {
    try {
      const accessToken = await refreshSession()
      return apiRequest(path, {
        method,
        body,
        headers: { ...headers, Authorization: `Bearer ${accessToken}` },
        auth,
        retry: false,
        ...options,
      })
    } catch (error) {
      if (error.name === 'AbortError') throw error
      expireSession()
      throw error
    }
  }

  const data = await parseResponse(response)
  if (!response.ok) {
    throw new ApiError(data?.message || `Request failed with status ${response.status}.`, response.status, data)
  }

  return data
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
  report: ({ patientId, type, date, signal }) => {
    const params = new URLSearchParams({ type, date })
    return apiRequest(
      `/doctor/patients/${encodeURIComponent(patientId)}/reports?${params}`,
      { signal },
    )
  },
}
