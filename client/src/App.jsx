import { BrowserRouter, Routes, Route } from 'react-router-dom'
import AppShell from './components/AppShell'
import ProtectedRoute from './components/ProtectedRoute'
import HomePage from './pages/HomePage'
import SignupPage from './pages/SignupPage'
import LoginPage from './pages/LoginPage'
import ReadingsPage from './pages/ReadingsPage'
import ReadingFormPage from './pages/ReadingFormPage'
import ReportsPage from './pages/ReportsPage'
import DoctorHomePage from './pages/DoctorHomePage'
import DoctorReportPage from './pages/DoctorReportPage'
import SessionExpiredPage from './pages/SessionExpiredPage'
import ApiErrorPage from './pages/ApiErrorPage'
import { UserRole } from './constants/roles'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/session-expired" element={<SessionExpiredPage />} />
        <Route path="/api-error" element={<ApiErrorPage />} />

        <Route element={<ProtectedRoute role={UserRole.PATIENT} />}>
          <Route element={<AppShell role={UserRole.PATIENT} />}>
            <Route path="/readings" element={<ReadingsPage />} />
            <Route path="/readings/new" element={<ReadingFormPage />} />
            <Route path="/readings/:id/edit" element={<ReadingFormPage />} />
            <Route path="/reports" element={<ReportsPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute role={UserRole.DOCTOR} />}>
          <Route element={<AppShell role={UserRole.DOCTOR} />}>
            <Route path="/doctor" element={<DoctorHomePage />} />
            <Route
              path="/doctor/patients/:patientId/reports"
              element={<DoctorReportPage />}
            />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
