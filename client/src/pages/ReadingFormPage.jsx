import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Alert from '../components/Alert'
import { readingsApi } from '../api/client'
import { SLOT_OPTIONS } from '../constants/slots'
import { readingDayForInput, todayIso } from '../utils/dates'
import {
  duplicateReadingMessage,
  MAX_READINGS_MESSAGE,
  validateReading,
} from '../utils/validation'

export default function ReadingFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const [date, setDate] = useState(isEdit ? '' : todayIso())
  const [slot, setSlot] = useState('morning_fasting')
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!isEdit) return undefined

    const controller = new AbortController()
    readingsApi
      .get(id, controller.signal)
      .then((reading) => {
        const item = reading.item || reading
        setDate(readingDayForInput(item))
        setSlot(item.slot)
        setValue(String(item.value))
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [id, isEdit])

  async function handleSubmit(e) {
    e.preventDefault()
    const validationError = validateReading({ date, value })
    if (validationError) return setError(validationError)

    setError('')
    setSaving(true)
    try {
      const existing = await readingsApi.list({ page: 1, limit: 4, date })
      const otherReadings = (existing.items || []).filter(
        (reading) => String(reading.id) !== String(id),
      )

      if (otherReadings.some((reading) => reading.slot === slot)) {
        setError(duplicateReadingMessage(slot))
        return
      }
      if (otherReadings.length >= 4) {
        setError(MAX_READINGS_MESSAGE)
        return
      }

      const payload = { reading_date: date, slot, value: Number(value) }
      if (isEdit) await readingsApi.update(id, payload)
      else await readingsApi.create(payload)
      navigate('/readings', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this glucose reading?')) return

    setDeleting(true)
    setError('')
    try {
      await readingsApi.remove(id)
      navigate('/readings', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-lg">
      <Link to="/readings" className="text-sm font-semibold text-primary hover:underline">
        ← Back to readings
      </Link>
      <h1 className="font-headline mt-4 text-[26px] font-semibold text-ink md:text-[34px]">
        {isEdit ? 'Edit reading' : 'Add reading'}
      </h1>
      <p className="text-sm text-muted">
        Date, time slot, and glucose value in mg/dl.
      </p>

      <article className="panel mt-6 p-8">
        {error ? (
          <div className="mb-4">
            <Alert>{error}</Alert>
          </div>
        ) : null}
        {loading ? <p className="text-sm text-muted">Loading reading…</p> : null}

        {!loading ? <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-ink">Date</span>
            <input
              type="date"
              value={date}
              max={todayIso()}
              onChange={(e) => {
                setDate(e.target.value)
                setError('')
              }}
              className="field-input"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-ink">Time slot</span>
            <select
              value={slot}
              onChange={(e) => {
                setSlot(e.target.value)
                setError('')
              }}
              className="field-input"
            >
              {SLOT_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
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
              onChange={(e) => {
                setValue(e.target.value)
                setError('')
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
        </form> : null}
      </article>
    </div>
  )
}
