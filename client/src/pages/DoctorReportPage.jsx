import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import ReportPanel from '../components/ReportPanel'
import { fetchDoctorReportRequest } from '../store/doctorSlice'
import { todayIso } from '../utils/dates'

export default function DoctorReportPage() {
  const { patientId } = useParams()
  const location = useLocation()
  const dispatch = useDispatch()
  const { report, reportLoading, reportError } = useSelector((state) => state.doctor)
  const [selectedDate, setSelectedDate] = useState(todayIso())
  const [tab, setTab] = useState('daily')
  const patientName =
    report?.patient?.name || location.state?.patient?.name || 'Patient'

  useEffect(() => {
    dispatch(
      fetchDoctorReportRequest({
        patientId,
        type: tab,
        date: selectedDate,
      }),
    )
  }, [dispatch, patientId, selectedDate, tab])

  return (
    <>
      <Link to="/doctor" className="text-sm font-semibold text-primary hover:underline">
        ← Back to patients
      </Link>
      <div>
        <p className="text-xs font-semibold tracking-wide text-primary uppercase">
          Read-only
        </p>
        <h1 className="font-headline text-[26px] font-semibold text-ink md:text-[34px]">
          Reports · {patientName}
        </h1>
        <p className="mt-1 text-sm text-muted">Doctor view of patient stats</p>
      </div>

      <ReportPanel
        report={report}
        loading={reportLoading}
        error={reportError}
        tab={tab}
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        onTabChange={setTab}
        emptyMessage="This patient has no readings in the selected range."
      />
    </>
  )
}
