import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Alert from '../components/Alert'
import { doctorApi } from '../api/client'

export default function DoctorHomePage() {
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    doctorApi
      .patients(controller.signal)
      .then((data) => setPatients(data.items || []))
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [])

  return (
    <>
      <div>
        <h1 className="font-headline text-[26px] font-semibold text-ink md:text-[34px]">
          Assigned patients
        </h1>
        <p className="text-sm text-muted">
          View reports for patients assigned to you (read-only).
        </p>
      </div>

      {error ? <Alert>{error}</Alert> : null}

      <div className="panel overflow-hidden">
        {loading ? <p className="p-8 text-center text-sm text-muted">Loading patients…</p> : null}
        {!loading && patients.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">No assigned patients found.</p>
        ) : null}
        <ul>
          {patients.map((p, i) => (
            <li
              key={p.id}
              className={`flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-sand/60 ${
                i > 0 ? 'border-t border-line/80' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sky font-bold text-primary">
                  {p.name.charAt(0)}
                </span>
                <div>
                  <p className="font-bold text-ink">{p.name}</p>
                  <p className="text-sm text-muted">{p.email}</p>
                </div>
              </div>
              <Link
                to={`/doctor/patients/${p.id}/reports`}
                state={{ patient: p }}
                className="btn-primary"
              >
                View reports
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
