import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import AuthLayout from '../components/AuthLayout'
import Alert from '../components/Alert'
import { authApi } from '../api/client'
import { UserRole } from '../constants/roles'
import { setAuth } from '../store/authSlice'
import { validateLogin } from '../utils/validation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    const validationError = validateLogin({ email, password })
    if (validationError) {
      setError(validationError)
      return
    }

    setError('')
    setLoading(true)
    try {
      const data = await authApi.login({ email: email.trim(), password })
      dispatch(setAuth(data))
      navigate(
        data.user.role === UserRole.DOCTOR ? '/doctor' : '/readings',
        { replace: true },
      )
    } catch (requestError) {
      setError(requestError.message || 'Invalid credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <article className="panel p-8">
        <header className="mb-6">
          <h1 className="font-headline mb-1 text-[26px] font-semibold text-ink md:text-[34px]">
            Log in
          </h1>
          <p className="text-sm text-muted">Welcome back to Sweety.</p>
        </header>

        {error ? (
          <div className="mb-4">
            <Alert>{error}</Alert>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-ink">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setError('')
              }}
              placeholder="you@example.com"
              className="field-input"
              autoComplete="email"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-ink">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setError('')
              }}
              placeholder="Your password"
              className="field-input"
              autoComplete="current-password"
            />
          </label>
          <button
            type="submit"
            className="btn-primary mt-1 w-full py-3 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={loading}
          >
            {loading ? 'Logging in…' : 'Log in'}
          </button>
        </form>

        <footer className="mt-4 border-t border-line/70 pt-4 text-center text-sm text-muted">
          New here?{' '}
          <Link to="/signup" className="font-semibold text-primary hover:underline">
            Create an account
          </Link>
        </footer>
      </article>
    </AuthLayout>
  )
}
