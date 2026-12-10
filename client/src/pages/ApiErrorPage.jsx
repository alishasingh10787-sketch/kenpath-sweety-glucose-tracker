import { Link } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'

export default function ApiErrorPage() {
  return (
    <AuthLayout footer="Sweety · Connection">
      <article className="panel p-8 text-center">
        <span className="material-symbols-outlined text-4xl text-error" aria-hidden>
          cloud_off
        </span>
        <h1 className="font-headline mt-4 text-[26px] font-semibold text-ink">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-muted">
          We couldn’t reach the Sweety API. Check your connection and try again.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            className="btn-primary"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
          <Link to="/" className="btn-secondary">
            Go home
          </Link>
        </div>
      </article>
    </AuthLayout>
  )
}
