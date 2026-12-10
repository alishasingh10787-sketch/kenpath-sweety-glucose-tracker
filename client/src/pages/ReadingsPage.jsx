import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import Alert from '../components/Alert'
import PageHeader from '../components/PageHeader'
import { slotLabel } from '../constants/slots'
import {
  clearReadingsError,
  deleteReadingRequest,
  fetchReadingsRequest,
} from '../store/readingsSlice'
import { formatDate, todayIso } from '../utils/dates'

export default function ReadingsPage() {
  const [showReminder, setShowReminder] = useState(true)
  const [filterDate, setFilterDate] = useState('')
  const [page, setPage] = useState(1)
  const dispatch = useDispatch()
  const today = todayIso()
  const {
    items,
    total,
    totalPages,
    limit,
    todayCount,
    loading,
    error,
    deletingId,
  } = useSelector((state) => state.readings)

  useEffect(() => {
    dispatch(fetchReadingsRequest({ page, limit: 10, date: filterDate }))
  }, [dispatch, filterDate, page])

  function handleDelete(reading) {
    if (
      !window.confirm(
        `Delete the ${slotLabel(reading.slot)} reading from ${formatDate(reading.reading_date)}?`,
      )
    ) {
      return
    }

    dispatch(
      deleteReadingRequest({
        id: reading.id,
        refreshList: true,
        page,
        date: filterDate,
        itemCount: items.length,
      }),
    )
    if (items.length === 1 && page > 1) setPage((current) => current - 1)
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

      <PageHeader
        title="Readings"
        description="Track up to 4 blood glucose readings per day in mg/dl."
        actions={
          <>
            <label className="flex items-center gap-2">
              <span className="whitespace-nowrap text-xs font-semibold text-muted">
                Filter by date
              </span>
              <input
                type="date"
                value={filterDate}
                max={today}
                onChange={(event) => {
                  dispatch(clearReadingsError())
                  setFilterDate(event.target.value)
                  setPage(1)
                }}
                className="field-input !w-auto"
              />
            </label>
            {filterDate ? (
              <button
                type="button"
                className="btn-secondary !px-3 !py-2 text-xs"
                onClick={() => {
                  setFilterDate('')
                  setPage(1)
                }}
              >
                Clear
              </button>
            ) : null}
            <Link to="/readings/new" className="btn-primary">
              <span className="material-symbols-outlined text-lg" aria-hidden>
                add
              </span>
              Add reading
            </Link>
          </>
        }
      />

      <section aria-label="Glucose readings table" className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-surface-low">
                <th className="px-4 py-3 text-xs font-semibold text-muted md:px-6">Date</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted md:px-6">Time slot</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted md:px-6">
                  Glucose value
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-muted md:px-6">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {loading ? (
                <tr>
                  <td colSpan="4" className="px-6 py-10 text-center text-sm text-muted">
                    Loading readings…
                  </td>
                </tr>
              ) : null}
              {!loading && items.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-10 text-center text-sm text-muted">
                    No readings found.
                  </td>
                </tr>
              ) : null}
              {!loading &&
                items.map((reading) => (
                  <tr key={reading.id} className="hover:bg-sand/60">
                    <td className="px-4 py-3.5 text-sm text-ink tabular md:px-6">
                      {formatDate(reading.reading_date)}
                    </td>
                    <td className="px-4 py-3.5 md:px-6">
                      <span className="slot-pill">{slotLabel(reading.slot)}</span>
                    </td>
                    <td className="px-4 py-3.5 text-base font-bold text-ink tabular md:px-6">
                      {reading.value} mg/dl
                    </td>
                    <td className="px-4 py-3.5 text-right md:px-6">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          to={`/readings/${reading.id}/edit`}
                          className="rounded px-3 py-1.5 text-xs font-semibold text-primary hover:bg-sky"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(reading)}
                          disabled={deletingId === reading.id}
                          className="rounded px-3 py-1.5 text-xs font-semibold text-error hover:bg-error-bg"
                        >
                          {deletingId === reading.id ? 'Deleting…' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <nav
          aria-label="Pagination"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface-low px-4 py-3 md:px-6"
        >
          <span className="text-sm text-muted tabular">
            {total
              ? `Showing ${(page - 1) * limit + 1}–${Math.min(page * limit, total)} of ${total} readings`
              : 'Showing 0 readings'}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((current) => current - 1)}
              className="btn-secondary !px-3 !py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-50"
              disabled={loading || page <= 1}
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => setPage((current) => current + 1)}
              className="btn-secondary !px-3 !py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-50"
              disabled={loading || page >= totalPages}
            >
              Next
            </button>
          </div>
        </nav>
      </section>
    </>
  )
}
