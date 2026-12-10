import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import AuthLayout from '../components/AuthLayout'
import Alert from '../components/Alert'
import { clearAuthError, consumeRedirect, loginRequest } from '../store/authSlice'
import { validateLogin } from '../utils/validation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState('')
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { status, error, redirectTo } = useSelector((state) => state.auth)

  useEffect(() => {
    if (!redirectTo) return
    navigate(redirectTo, { replace: true })
    dispatch(consumeRedirect())
  }, [dispatch, navigate, redirectTo])

  function handleSubmit(event) {
    event.preventDefault()
    const validationError = validateLogin({ email, password })
    if (validationError) {
      setFormError(validationError)
      return
    }

    setFormError('')
    dispatch(loginRequest({ email: email.trim(), password }))
  }

  const message = formError || error

  return (
    <AuthLayout>
      <article className="panel p-8">
        <header className="mb-6">
          <h1 className="font-headline mb-1 text-[26px] font-semibold text-ink md:text-[34px]">
            Log in
          </h1>
          <p className="text-sm text-muted">Welcome back to Sweety.</p>
        </header>

        {message ? (
          <div className="mb-4">
            <Alert>{message}</Alert>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-ink">Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setFormError('')
                dispatch(clearAuthError())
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
              onChange={(event) => {
                setPassword(event.target.value)
                setFormError('')
                dispatch(clearAuthError())
              }}
              placeholder="Your password"
              className="field-input"
              autoComplete="current-password"
            />
          </label>
          <button
            type="submit"
            className="btn-primary mt-1 w-full py-3 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={status === 'loading'}
          >
            {status === 'loading' ? 'Logging in…' : 'Log in'}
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
