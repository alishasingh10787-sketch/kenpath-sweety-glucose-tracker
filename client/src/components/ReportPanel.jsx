import Alert from './Alert'
import ReadingsChart from './ReadingsChart'
import { slotLabel } from '../constants/slots'
import { formatReportRange, todayIso } from '../utils/dates'

const TABS = [
  ['daily', 'Daily'],
  ['mtd', 'Month-to-date'],
  ['monthly', 'Monthly'],
]

export default function ReportPanel({
  report,
  loading,
  error,
  tab,
  selectedDate,
  onDateChange,
  onTabChange,
  emptyMessage = 'Add readings for this period to see your report.',
}) {
  return (
    <>
      <div className="panel flex flex-wrap items-end gap-4 p-5">
        <label className="flex min-w-[180px] flex-1 flex-col gap-1">
          <span className="text-xs font-semibold text-ink">Selected date</span>
          <input
            type="date"
            value={selectedDate}
            max={todayIso()}
            onChange={(event) => onDateChange(event.target.value)}
            className="field-input"
          />
        </label>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Report type">
          {TABS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => {
                if (key !== tab) onTabChange(key)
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
        <p className="text-sm text-muted">Range: {formatReportRange(report.range)}</p>
      ) : null}

      {loading ? (
        <div className="panel p-12 text-center text-sm text-muted">Loading report…</div>
      ) : null}

      {!loading && report?.count === 0 ? (
        <div className="panel p-12 text-center">
          <h2 className="font-headline text-xl text-ink">No readings in this range</h2>
          <p className="mt-2 text-sm text-muted">{emptyMessage}</p>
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

          <ReadingsChart
            readings={report.readings}
            title={tab === 'daily' ? 'Readings on this day' : 'Readings over this period'}
          />

          {tab === 'daily' ? (
            <div className="panel overflow-hidden">
              <div className="border-b border-line px-5 py-3.5 text-sm font-bold text-ink">
                Readings on this day
              </div>
              <ul>
                {(report.readings || []).map((reading) => (
                  <li
                    key={`${reading.reading_date}-${reading.slot}`}
                    className="flex items-center justify-between border-t border-line/80 px-5 py-3.5 text-sm"
                  >
                    <span className="slot-pill">{slotLabel(reading.slot)}</span>
                    <span className="font-bold text-ink tabular">{reading.value} mg/dl</span>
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
