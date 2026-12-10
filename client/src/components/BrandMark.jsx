import { Link } from 'react-router-dom'

export default function BrandMark({ to = '/', centered = false }) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
        centered ? 'justify-center' : ''
      }`}
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-white">
        <span className="material-symbols-outlined text-xl" aria-hidden>
          water_drop
        </span>
      </span>
      <span className="font-headline text-2xl font-semibold text-ink">Sweety</span>
    </Link>
  )
}
