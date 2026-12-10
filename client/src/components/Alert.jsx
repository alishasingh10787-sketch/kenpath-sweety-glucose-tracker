export default function Alert({ tone = 'error', children, onDismiss }) {
  const styles =
    tone === 'error'
      ? 'border-error/25 bg-error-bg text-error-text'
      : 'border-primary/25 bg-sky text-ink'

  const icon = tone === 'error' ? 'error' : 'notifications_active'
  const iconColor = tone === 'error' ? 'text-error' : 'text-primary'

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-start justify-between gap-2 rounded-md border px-4 py-2.5 text-sm ${styles}`}
    >
      <div className="flex items-start gap-2">
        <span className={`material-symbols-outlined mt-0.5 text-lg ${iconColor}`} aria-hidden>
          {icon}
        </span>
        <span className="flex-1 leading-relaxed">{children}</span>
      </div>
      {onDismiss ? (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={onDismiss}
          className="rounded p-1 hover:bg-white/50"
        >
          <span className="material-symbols-outlined text-base" aria-hidden>
            close
          </span>
        </button>
      ) : null}
    </div>
  )
}
