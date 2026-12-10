import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import Alert from '../components/Alert'
import { doctorApi } from '../api/client'
import { slotLabel } from '../constants/slots'
import { formatReportRange, todayIso } from '../utils/dates'

export default function DoctorReportPage() {
  const { patientId } = useParams()
  const location = useLocation()
  const [patientName, setPatientName] = useState(location.state?.patient?.name || 'Patient')
  const [selectedDate, setSelectedDate] = useState(todayIso())
  const [tab, setTab] = useState('daily')
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (location.state?.patient?.name) return undefined

    const controller = new AbortController()
    doctorApi
      .patients(controller.signal)
      .then((data) => {
        const patient = (data.items || []).find(
          (item) => String(item.id) === String(patientId),
        )
        if (patient) setPatientName(patient.name)
      })
      .catch(() => {})

    return () => controller.abort()
  }, [location.state, patientId])

  useEffect(() => {
    const controller = new AbortController()

    doctorApi
      .report({ patientId, type: tab, date: selectedDate, signal: controller.signal })
      .then(setReport)
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [patientId, selectedDate, tab])

  return (
    <>
      <Link to="/doctor" className="text-sm font-semibold text-primary hover:underline">
        ← Back to patients
      </Link>
      <div className="mt-4">
        <p className="text-xs font-semibold tracking-wide text-primary uppercase">
          Read-only
        </p>
        <h1 className="font-headline text-[26px] font-semibold text-ink md:text-[34px]">
          Reports · {patientName}
        </h1>
        <p className="text-sm text-muted">Doctor view of patient stats</p>
      </div>

      <div className="panel flex flex-wrap items-end gap-4 p-5">
        <label className="flex min-w-[180px] flex-1 flex-col gap-1">
          <span className="text-xs font-semibold text-ink">Selected date</span>
          <input
            type="date"
            value={selectedDate}
            max={todayIso()}
            onChange={(event) => {
              setLoading(true)
              setError('')
              setSelectedDate(event.target.value)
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
        <div className="panel p-12 text-center text-sm text-muted">
          No readings in this range.
        </div>
      ) : null}

      {!loading && report?.count > 0 ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Highest', String(report.highest), 'mg/dl'],
              ['Lowest', String(report.lowest), 'mg/dl'],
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

          {tab === 'daily' && report.readings?.length ? (
            <div className="panel overflow-hidden">
              <ul>
                {report.readings.map((reading) => (
                  <li
                    key={`${reading.reading_date}-${reading.slot}`}
                    className="flex items-center justify-between border-t border-line/80 px-5 py-3.5 text-sm first:border-t-0"
                  >
                    <span className="slot-pill">{slotLabel(reading.slot)}</span>
                    <span className="font-bold text-ink tabular">
                      {reading.value} mg/dl
                    </span>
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
