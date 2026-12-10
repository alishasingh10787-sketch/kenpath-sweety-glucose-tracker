import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Alert from '../components/Alert'
import { readingsApi } from '../api/client'
import { slotLabel } from '../constants/slots'
import { formatDate, todayIso } from '../utils/dates'

export default function ReadingsPage() {
  const [showReminder, setShowReminder] = useState(true)
  const [readings, setReadings] = useState([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [filterDate, setFilterDate] = useState('')
  const [todayCount, setTodayCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const today = todayIso()
  const limit = 10

  useEffect(() => {
    const controller = new AbortController()

    readingsApi
      .list({ page, limit, date: filterDate, signal: controller.signal })
      .then((data) => {
        setReadings(data.items || [])
        setTotal(data.total || 0)
        setTotalPages(Math.max(data.totalPages || 1, 1))
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [filterDate, page, reloadKey])

  useEffect(() => {
    const controller = new AbortController()
    readingsApi
      .list({ page: 1, limit: 4, date: today, signal: controller.signal })
      .then((data) => setTodayCount(data.total || data.items?.length || 0))
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      })

    return () => controller.abort()
  }, [reloadKey, today])

  async function handleDelete(reading) {
    if (!window.confirm(`Delete the ${slotLabel(reading.slot)} reading from ${formatDate(reading.reading_date)}?`)) {
      return
    }

    setDeletingId(reading.id)
    setError('')
    try {
      await readingsApi.remove(reading.id)
      setLoading(true)
      if (readings.length === 1 && page > 1) {
        setPage((current) => current - 1)
      } else {
        setReloadKey((current) => current + 1)
      }
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <>
      {showReminder && todayCount < 4 ? (
        <Alert tone="info" onDismiss={() => setShowReminder(false)}>
          Don’t forget today’s 4 readings — {todayCount} of 4 slots logged for{' '}
          {formatDate(today)}.
        </Alert>
      ) : null}

      {error ? <Alert>{error}</Alert> : null}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-[26px] font-semibold text-ink md:text-[34px]">
            Readings
          </h1>
          <p className="text-sm text-muted">
            Track up to 4 blood glucose readings per day in mg/dl.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2">
            <span className="whitespace-nowrap text-xs font-semibold text-muted">
              Filter by date
            </span>
            <input
              type="date"
              value={filterDate}
              max={today}
              onChange={(event) => {
                setLoading(true)
                setError('')
                setFilterDate(event.target.value)
                setPage(1)
              }}
              className="field-input !w-auto"
            />
          </label>
          <Link to="/readings/new" className="btn-primary">
            <span className="material-symbols-outlined text-lg" aria-hidden>
              add
            </span>
            Add reading
          </Link>
        </div>
      </div>

      <section aria-label="Glucose readings table">
        <div className="overflow-x-auto rounded-md border border-line bg-white shadow-sm">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-surface-low">
                <th className="px-6 py-3 text-xs font-semibold text-muted">Date</th>
                <th className="px-6 py-3 text-xs font-semibold text-muted">Time slot</th>
                <th className="px-6 py-3 text-xs font-semibold text-muted">Glucose value</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-muted">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {!loading && readings.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-10 text-center text-sm text-muted">
                    No readings found.
                  </td>
                </tr>
              ) : null}
              {loading ? (
                <tr>
                  <td colSpan="4" className="px-6 py-10 text-center text-sm text-muted">
                    Loading readings…
                  </td>
                </tr>
              ) : null}
              {!loading && readings.map((r) => (
                <tr key={r.id} className="hover:bg-sand/60">
                  <td className="px-6 py-3.5 text-sm text-ink tabular">
                    {formatDate(r.reading_date)}
                  </td>
                  <td className="px-6 py-3.5">
                    <span className="slot-pill">{slotLabel(r.slot)}</span>
                  </td>
                  <td className="px-6 py-3.5 text-base font-bold text-ink tabular">
                    {r.value} mg/dl
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Link
                        to={`/readings/${r.id}/edit`}
                        className="rounded px-3 py-1.5 text-xs font-semibold text-primary hover:bg-sky"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(r)}
                        disabled={deletingId === r.id}
                        className="rounded px-3 py-1.5 text-xs font-semibold text-error hover:bg-error-bg"
                      >
                        {deletingId === r.id ? 'Deleting…' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <nav
            aria-label="Pagination"
            className="flex items-center justify-between border-t border-line bg-surface-low px-6 py-3"
          >
            <span className="text-sm text-muted tabular">
              {total
                ? `Showing ${(page - 1) * limit + 1}–${Math.min(page * limit, total)} of ${total} readings`
                : 'Showing 0 readings'}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setLoading(true)
                  setError('')
                  setPage((current) => current - 1)
                }}
                className="btn-secondary !px-3 !py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-50"
                disabled={loading || page <= 1}
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoading(true)
                  setError('')
                  setPage((current) => current + 1)
                }}
                className="btn-secondary !px-3 !py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-50"
                disabled={loading || page >= totalPages}
              >
                Next
              </button>
            </div>
          </nav>
        </div>
      </section>
    </>
  )
}
