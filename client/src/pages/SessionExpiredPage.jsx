import { Link } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'

export default function SessionExpiredPage() {
  return (
    <AuthLayout footer="Sweety · Secure session">
      <article className="panel p-8 text-center">
        <span className="material-symbols-outlined text-4xl text-primary" aria-hidden>
          lock_clock
        </span>
        <h1 className="font-headline mt-4 text-[26px] font-semibold text-ink">
          Session expired
        </h1>
        <p className="mt-2 text-sm text-muted">
          Your access token expired and refresh failed. Please log in again to continue.
        </p>
        <Link to="/login" className="btn-primary mt-6 inline-flex">
          Log in again
        </Link>
      </article>
    </AuthLayout>
  )
}
