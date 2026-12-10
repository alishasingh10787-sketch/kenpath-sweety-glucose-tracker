import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatDate, toIsoDate } from '../utils/dates'
import { slotLabel } from '../constants/slots'

function chartRows(readings = []) {
  return readings.map((reading) => {
    const day = reading.reading_date_iso || toIsoDate(reading.reading_date)
    return {
      key: `${day}-${reading.slot}`,
      label: formatDate(day, 'MMM d'),
      value: reading.value,
      slot: slotLabel(reading.slot),
      day,
    }
  })
}

export default function ReadingsChart({ readings, title = 'Readings over this period' }) {
  const data = chartRows(readings)

  if (!data.length) return null

  return (
    <section className="panel p-5" aria-label={title}>
      <h2 className="mb-4 text-sm font-bold text-ink">{title}</h2>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
            <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
            <XAxis dataKey="label" tick={{ fill: '#475569', fontSize: 12 }} />
            <YAxis
              domain={[40, 600]}
              tick={{ fill: '#475569', fontSize: 12 }}
              width={42}
            />
            <Tooltip
              formatter={(value) => [`${value} mg/dl`, 'Glucose']}
              labelFormatter={(_, payload) => {
                const point = payload?.[0]?.payload
                return point ? `${formatDate(point.day)} · ${point.slot}` : ''
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="value"
              name="Glucose (mg/dl)"
              stroke="#1e4e79"
              strokeWidth={2}
              dot={{ r: 4, fill: '#1e4e79' }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
