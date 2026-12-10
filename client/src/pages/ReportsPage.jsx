import { useEffect, useState } from 'react'
import Alert from '../components/Alert'
import { reportsApi } from '../api/client'
import { slotLabel } from '../constants/slots'
import { formatReportRange, todayIso } from '../utils/dates'

export default function ReportsPage() {
  const [selectedDate, setSelectedDate] = useState(todayIso())
  const [tab, setTab] = useState('daily')
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    reportsApi
      .get({ type: tab, date: selectedDate, signal: controller.signal })
      .then(setReport)
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [selectedDate, tab])

  return (
    <>
      <div>
        <h1 className="font-headline text-[26px] font-semibold text-ink md:text-[34px]">
          Reports
        </h1>
        <p className="text-sm text-muted">
          Highest, lowest, average (1 decimal), and reading count.
        </p>
      </div>

      <div className="panel flex flex-wrap items-end gap-4 p-5">
        <label className="flex min-w-[180px] flex-1 flex-col gap-1">
          <span className="text-xs font-semibold text-ink">Selected date</span>
          <input
            type="date"
            value={selectedDate}
            max={todayIso()}
            onChange={(e) => {
              setLoading(true)
              setError('')
              setSelectedDate(e.target.value)
            }}
            className="field-input"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          {[
            ['daily', 'Daily'],
            ['mtd', 'Month-to-date'],
            ['monthly', 'Monthly'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                if (key !== tab) {
                  setLoading(true)
                  setError('')
                  setTab(key)
                }
              }}
              className={`rounded-md px-4 py-2.5 text-sm font-semibold transition ${
                tab === key
                  ? 'bg-primary text-white'
                  : 'border border-line bg-white text-ink hover:bg-surface-low'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error ? <Alert>{error}</Alert> : null}

      {report?.range ? (
        <p className="text-sm text-muted">
          Range: {formatReportRange(report.range)}
        </p>
      ) : null}

      {loading ? (
        <div className="panel p-12 text-center text-sm text-muted">Loading report…</div>
      ) : null}

      {!loading && report?.count === 0 ? (
        <div className="panel p-12 text-center">
          <h2 className="font-headline text-xl text-ink">No readings in this range</h2>
          <p className="mt-2 text-sm text-muted">
            Add readings for this period to see your report.
          </p>
        </div>
      ) : null}

      {!loading && report?.count > 0 ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Highest', `${report.highest}`, 'mg/dl'],
              ['Lowest', `${report.lowest}`, 'mg/dl'],
              ['Average', Number(report.average).toFixed(1), 'mg/dl'],
              ['Readings', String(report.count), 'total'],
            ].map(([label, val, unit]) => (
              <div key={label} className="stat-tile">
                <p className="text-xs font-semibold tracking-wide text-muted uppercase">
                  {label}
                </p>
                <p className="font-headline mt-2 text-3xl text-ink tabular">{val}</p>
                <p className="mt-1 text-xs text-muted">{unit}</p>
              </div>
            ))}
          </div>

          {tab === 'daily' ? (
            <div className="panel overflow-hidden">
              <div className="border-b border-line px-5 py-3.5 text-sm font-bold text-ink">
                Readings on this day
              </div>
              <ul>
                {(report.readings || []).map((r) => (
                  <li
                    key={`${r.reading_date}-${r.slot}`}
                    className="flex items-center justify-between border-t border-line/80 px-5 py-3.5 text-sm"
                  >
                    <span className="slot-pill">{slotLabel(r.slot)}</span>
                    <span className="font-bold text-ink tabular">{r.value} mg/dl</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </>
      ) : null}
    </>
  )
}
