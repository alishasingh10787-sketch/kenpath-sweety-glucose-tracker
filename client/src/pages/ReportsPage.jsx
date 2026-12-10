import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import PageHeader from '../components/PageHeader'
import ReportPanel from '../components/ReportPanel'
import { fetchReportRequest } from '../store/reportsSlice'
import { todayIso } from '../utils/dates'

export default function ReportsPage() {
  const [selectedDate, setSelectedDate] = useState(todayIso())
  const [tab, setTab] = useState('daily')
  const dispatch = useDispatch()
  const { report, loading, error } = useSelector((state) => state.reports)

  useEffect(() => {
    dispatch(fetchReportRequest({ type: tab, date: selectedDate }))
  }, [dispatch, selectedDate, tab])

  return (
    <>
      <PageHeader
        title="Reports"
        description="Highest, lowest, average (1 decimal), and reading count."
      />
      <ReportPanel
        report={report}
        loading={loading}
        error={error}
        tab={tab}
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        onTabChange={setTab}
      />
    </>
  )
}
