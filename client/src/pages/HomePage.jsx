import { Link } from 'react-router-dom'
import BrandMark from '../components/BrandMark'
import { SLOT_OPTIONS } from '../constants/slots'

export default function HomePage() {
  return (
    <div className="sweety-atmosphere flex min-h-screen flex-col">
      <header className="border-b border-line/70 bg-sand/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 md:px-8">
          <BrandMark />
          <nav className="flex items-center gap-2" aria-label="Site actions">
            <Link
              to="/login"
              className="rounded px-4 py-2 text-sm font-semibold text-primary transition hover:bg-sky"
            >
              Log in
            </Link>
            <Link to="/signup" className="btn-primary">
              Sign up
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-6 py-12 md:px-8 md:py-16">
        <div className="grid w-full items-center gap-10 md:grid-cols-12 md:gap-8">
          <section className="md:col-span-7 md:pr-8">
            <div className="mb-6 inline-flex w-fit items-center gap-1 rounded-full bg-sky px-3.5 py-1.5 text-ink">
              <span className="material-symbols-outlined text-sm text-primary" aria-hidden>
                verified_user
              </span>
              <span className="text-xs font-semibold">Patient & Care Team Companion</span>
            </div>

            <h1 className="font-headline max-w-xl text-4xl font-semibold tracking-tight text-ink md:text-5xl md:leading-[54px]">
              Steady, calm blood glucose tracking for every day.
            </h1>

            <p className="mt-6 max-w-prose text-base leading-6 text-muted">
              Log up to 4 daily glucose readings across key mealtime moments and
              review clear daily, month-to-date, and monthly reports with your doctor.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/signup" className="btn-primary">
                Sign up
              </Link>
              <Link to="/login" className="btn-secondary">
                Log in
              </Link>
            </div>
          </section>

          <section className="flex flex-col gap-4 md:col-span-5" aria-label="Daily reading slots preview">
            <div className="flex items-center justify-between rounded-md border border-line bg-white px-4 py-3 shadow-sm">
              <div className="flex items-center gap-2">
                <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-sky text-primary">
                  <span className="animate-care-pulse absolute inset-0 rounded-full bg-sky" aria-hidden />
                  <span className="material-symbols-outlined relative text-base" aria-hidden>
                    person
                  </span>
                </span>
                <span className="text-xs font-semibold text-ink">Patient log</span>
              </div>
              <span className="text-xs font-semibold text-ink">Doctor review</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white">
                <span className="material-symbols-outlined text-base" aria-hidden>
                  stethoscope
                </span>
              </span>
            </div>

            <article className="panel p-8">
              <header className="mb-6 flex items-center justify-between border-b border-line/70 pb-4">
                <div>
                  <h2 className="text-xl font-bold text-ink">Today’s 4 daily slots</h2>
                  <p className="text-sm text-muted">Ready for your first check-in</p>
                </div>
                <span className="rounded-full bg-surface-low px-3 py-1 text-xs font-semibold text-muted tabular">
                  0 / 4
                </span>
              </header>
              <ul className="flex flex-col gap-2">
                {SLOT_OPTIONS.map((slot) => (
                  <li
                    key={slot.value}
                    className="flex items-center justify-between rounded border border-line/60 bg-sand px-4 py-3"
                  >
                    <span className="text-sm text-ink">{slot.label}</span>
                    <span className="font-mono text-[13px] text-muted tabular">— mg/dl</span>
                  </li>
                ))}
              </ul>
            </article>
          </section>
        </div>
      </main>

      <footer className="border-t border-line/70">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-6 py-4 text-sm text-muted md:px-8">
          <p>Sweety · Clinical Blood Glucose Companion</p>
          <p>Up to 4 readings per day · mg/dl</p>
        </div>
      </footer>
    </div>
  )
}
