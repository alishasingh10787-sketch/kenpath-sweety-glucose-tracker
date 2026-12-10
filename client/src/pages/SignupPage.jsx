import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import AuthLayout from '../components/AuthLayout'
import Alert from '../components/Alert'
import { UserRole } from '../constants/roles'
import {
  clearAuthError,
  consumeRedirect,
  registerRequest,
} from '../store/authSlice'
import { validateSignup } from '../utils/validation'

export default function SignupPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState(UserRole.PATIENT)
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
    const validationError = validateSignup({ name, email, password })
    if (validationError) {
      setFormError(validationError)
      return
    }

    setFormError('')
    dispatch(
      registerRequest({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      }),
    )
  }

  const message = formError || error

  return (
    <AuthLayout>
      <article className="panel p-8">
        <header className="mb-6">
          <h1 className="font-headline mb-1 text-[26px] font-semibold text-ink md:text-[34px]">
            Create your account
          </h1>
          <p className="text-sm text-muted">
            {role === UserRole.DOCTOR
              ? 'Create a doctor account to review assigned patient reports.'
              : 'Start tracking your daily glucose readings in under a minute.'}
          </p>
        </header>

        {message ? (
          <div className="mb-4">
            <Alert>{message}</Alert>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <fieldset className="flex flex-col gap-2">
            <legend className="text-xs font-semibold text-ink">I am signing up as</legend>
            <div className="grid grid-cols-2 gap-2">
              {[
                [UserRole.PATIENT, 'Patient'],
                [UserRole.DOCTOR, 'Doctor'],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => {
                    setRole(value)
                    setFormError('')
                    dispatch(clearAuthError())
                  }}
                  className={`rounded-md px-3 py-2.5 text-sm font-semibold transition ${
                    role === value
                      ? 'bg-primary text-white'
                      : 'border border-line bg-white text-ink hover:bg-surface-low'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-ink">Name</span>
            <input
              type="text"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                setFormError('')
                dispatch(clearAuthError())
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
              placeholder="Create a password"
              className={`field-input ${message.includes('Password') ? 'field-input-error' : ''}`}
              autoComplete="new-password"
            />
          </label>
          <button
            type="submit"
            className="btn-primary mt-1 w-full py-3 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={status === 'loading'}
          >
            {status === 'loading' ? 'Creating account…' : 'Create account'}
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
