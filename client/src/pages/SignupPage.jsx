import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import AuthLayout from '../components/AuthLayout'
import Alert from '../components/Alert'
import { authApi } from '../api/client'
import { UserRole } from '../constants/roles'
import { setAuth } from '../store/authSlice'
import { validateSignup } from '../utils/validation'

export default function SignupPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    const validationError = validateSignup({ name, email, password })
    if (validationError) {
      setError(validationError)
      return
    }

    setError('')
    setLoading(true)
    try {
      const data = await authApi.register({
        name: name.trim(),
        email: email.trim(),
        password,
      })
      dispatch(setAuth(data))
      navigate(
        data.user.role === UserRole.DOCTOR ? '/doctor' : '/readings',
        { replace: true },
      )
    } catch (requestError) {
      setError(requestError.message || 'Unable to create your account.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <article className="panel p-8">
        <header className="mb-6">
          <h1 className="font-headline mb-1 text-[26px] font-semibold text-ink md:text-[34px]">
            Create your account
          </h1>
          <p className="text-sm text-muted">
            Start tracking your daily glucose readings in under a minute.
          </p>
        </header>

        {error ? (
          <div className="mb-4">
            <Alert>{error}</Alert>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-ink">Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setError('')
              }}
              placeholder="Enter your full name"
              className="field-input"
              autoComplete="name"
            />
          </label>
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
              placeholder="Create a password"
              className={`field-input ${error.includes('Password') ? 'field-input-error' : ''}`}
              autoComplete="new-password"
            />
          </label>
          <button
            type="submit"
            className="btn-primary mt-1 w-full py-3 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={loading}
          >
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <footer className="mt-6 border-t border-line/70 pt-4 text-center text-sm text-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-primary hover:underline">
            Log in
          </Link>
        </footer>
      </article>
    </AuthLayout>
  )
}
