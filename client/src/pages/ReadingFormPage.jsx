import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import Alert from '../components/Alert'
import { SLOT_OPTIONS } from '../constants/slots'
import {
  clearReadingFormError,
  deleteReadingRequest,
  fetchReadingRequest,
  resetReadingForm,
  saveReadingRequest,
  setReadingFormError,
} from '../store/readingsSlice'
import { readingDayForInput, todayIso } from '../utils/dates'
import { validateReading } from '../utils/validation'

export default function ReadingFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { current, currentLoading, saveStatus, saveError, deleteStatus, deletingId } =
    useSelector((state) => state.readings)
  const [date, setDate] = useState(isEdit ? '' : todayIso())
  const [slot, setSlot] = useState('morning_fasting')
  const [value, setValue] = useState('')
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    dispatch(resetReadingForm())
    if (isEdit) dispatch(fetchReadingRequest(id))
    return () => dispatch(resetReadingForm())
  }, [dispatch, id, isEdit])

  useEffect(() => {
    if (!current) return
    setDate(readingDayForInput(current))
    setSlot(current.slot)
    setValue(String(current.value))
  }, [current])

  useEffect(() => {
    if (submitted && (saveStatus === 'succeeded' || deleteStatus === 'succeeded')) {
      navigate('/readings', { replace: true })
    }
  }, [deleteStatus, navigate, saveStatus, submitted])

  function handleSubmit(event) {
    event.preventDefault()
    const validationError = validateReading({ date, value })
    if (validationError) {
      dispatch(setReadingFormError(validationError))
      return
    }

    setSubmitted(true)
    dispatch(saveReadingRequest({ id, date, slot, value }))
  }

  function handleDelete() {
    if (!window.confirm('Delete this glucose reading?')) return
    setSubmitted(true)
    dispatch(deleteReadingRequest({ id, refreshList: false }))
  }

  const saving = saveStatus === 'loading'
  const deleting = deleteStatus === 'loading' || deletingId === id

  return (
    <div className="mx-auto w-full max-w-lg">
      <Link to="/readings" className="text-sm font-semibold text-primary hover:underline">
        ← Back to readings
      </Link>
      <h1 className="font-headline mt-4 text-[26px] font-semibold text-ink md:text-[34px]">
        {isEdit ? 'Edit reading' : 'Add reading'}
      </h1>
      <p className="mt-1 text-sm text-muted">Date, time slot, and glucose value in mg/dl.</p>

      <article className="panel mt-6 p-6 md:p-8">
        {saveError ? (
          <div className="mb-4">
            <Alert>{saveError}</Alert>
          </div>
        ) : null}
        {currentLoading ? <p className="text-sm text-muted">Loading reading…</p> : null}

        {!currentLoading ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-ink">Date</span>
              <input
                type="date"
                value={date}
                max={todayIso()}
                onChange={(event) => {
                  setDate(event.target.value)
                  dispatch(clearReadingFormError())
                }}
                className="field-input"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-ink">Time slot</span>
              <select
                value={slot}
                onChange={(event) => {
                  setSlot(event.target.value)
                  dispatch(clearReadingFormError())
                }}
                className="field-input"
              >
                {SLOT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-ink">Value (mg/dl)</span>
              <input
                type="number"
                inputMode="numeric"
                value={value}
                onChange={(event) => {
                  setValue(event.target.value)
                  dispatch(clearReadingFormError())
                }}
                placeholder="e.g. 110"
                className="field-input"
              />
            </label>
            <div className="mt-2 flex flex-wrap gap-3">
              <button
                type="submit"
                className="btn-primary disabled:cursor-not-allowed disabled:opacity-60"
                disabled={saving || deleting}
              >
                {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Save reading'}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => navigate('/readings')}
              >
                Cancel
              </button>
              {isEdit ? (
                <button
                  type="button"
                  className="rounded-md px-4 py-2.5 text-sm font-semibold text-error hover:bg-error-bg disabled:opacity-60"
                  onClick={handleDelete}
                  disabled={saving || deleting}
                >
                  {deleting ? 'Deleting…' : 'Delete reading'}
                </button>
              ) : null}
            </div>
          </form>
        ) : null}
      </article>
    </div>
  )
}
