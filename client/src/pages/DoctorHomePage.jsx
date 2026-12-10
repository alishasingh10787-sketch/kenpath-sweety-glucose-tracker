import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import Alert from '../components/Alert'
import PageHeader from '../components/PageHeader'
import {
  assignPatientRequest,
  clearDoctorMessages,
  fetchPatientsRequest,
  resetAssignStatus,
  setDoctorError,
} from '../store/doctorSlice'

export default function DoctorHomePage() {
  const [email, setEmail] = useState('')
  const dispatch = useDispatch()
  const { patients, loading, error, info, assignStatus } = useSelector(
    (state) => state.doctor,
  )

  useEffect(() => {
    dispatch(fetchPatientsRequest())
  }, [dispatch])

  useEffect(() => {
    if (assignStatus !== 'succeeded') return
    setEmail('')
    dispatch(resetAssignStatus())
  }, [assignStatus, dispatch])

  function handleAssign(event) {
    event.preventDefault()
    if (assignStatus === 'loading') return
    if (!email.trim()) {
      dispatch(setDoctorError('Patient email is required.'))
      return
    }
    dispatch(assignPatientRequest(email.trim()))
  }

  return (
    <>
      <PageHeader
        title="Assigned patients"
        description="View reports for patients assigned to you (read-only)."
      />

      <form onSubmit={handleAssign} className="panel flex flex-wrap items-end gap-3 p-5">
        <label className="flex min-w-[220px] flex-1 flex-col gap-1">
          <span className="text-xs font-semibold text-ink">Assign patient by email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              dispatch(clearDoctorMessages())
            }}
            placeholder="patient@sweety.test"
            className="field-input"
          />
        </label>
        <button
          type="submit"
          className="btn-primary disabled:cursor-not-allowed disabled:opacity-60"
          disabled={assignStatus === 'loading'}
        >
          {assignStatus === 'loading' ? 'Assigning…' : 'Assign patient'}
        </button>
      </form>

      {error ? <Alert>{error}</Alert> : null}
      {info ? <Alert tone="info">{info}</Alert> : null}

      <div className="panel overflow-hidden">
        {loading ? (
          <p className="p-8 text-center text-sm text-muted">Loading patients…</p>
        ) : null}
        {!loading && patients.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">
            No assigned patients yet. Add a patient by email above.
          </p>
        ) : null}
        <ul>
          {patients.map((patient, index) => (
            <li
              key={patient.id}
              className={`flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-sand/60 ${
                index > 0 ? 'border-t border-line/80' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sky font-bold text-primary">
                  {patient.name.charAt(0)}
                </span>
                <div>
                  <p className="font-bold text-ink">{patient.name}</p>
                  <p className="text-sm text-muted">{patient.email}</p>
                </div>
              </div>
              <Link
                to={`/doctor/patients/${patient.id}/reports`}
                state={{ patient }}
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
