const STORAGE_KEY = 'sweetyAuth'

export function readAuthStorage() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    return {}
  }
}

export function saveAuthStorage({ user, accessToken, refreshToken }) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ user, accessToken, refreshToken }),
  )
}

export function clearAuthStorage() {
  localStorage.removeItem(STORAGE_KEY)
}

export function getAccessToken() {
  return readAuthStorage().accessToken || null
}

export function getRefreshToken() {
  return readAuthStorage().refreshToken || null
}

export function getStoredUser() {
  const stored = readAuthStorage()
  if (stored?.user && stored?.accessToken && stored?.refreshToken) {
    return stored.user
  }
  return null
}
