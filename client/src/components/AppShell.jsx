import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import BrandMark from './BrandMark'
import { authApi } from '../api/client'
import { UserRole } from '../constants/roles'
import { clearAuth } from '../store/authSlice'

const linkClass = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-semibold transition ${
    isActive ? 'bg-sky text-ink' : 'text-muted hover:bg-surface-low hover:text-ink'
  }`

export default function AppShell({ role = UserRole.PATIENT }) {
  const user = useSelector((state) => state.auth.user)
  const refreshToken = useSelector((state) => state.auth.refreshToken)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  async function handleLogout() {
    try {
      if (refreshToken) await authApi.logout(refreshToken)
    } catch {
      // Local logout must still complete if the server session already ended.
    } finally {
      dispatch(clearAuth())
      navigate('/login', { replace: true })
    }
  }

  return (
    <div className="sweety-atmosphere flex min-h-screen flex-col">
      <header className="border-b border-line/70 bg-sand/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4 md:px-8">
          <BrandMark to={role === UserRole.DOCTOR ? '/doctor' : '/readings'} />
          <nav className="flex flex-wrap items-center gap-1" aria-label="App">
            {role === UserRole.PATIENT ? (
              <>
                <NavLink to="/readings" className={linkClass}>
                  Readings
                </NavLink>
                <NavLink to="/reports" className={linkClass}>
                  Reports
                </NavLink>
              </>
            ) : (
              <NavLink to="/doctor" className={linkClass}>
                Patients
              </NavLink>
            )}
            {user ? (
              <span className="ml-2 hidden rounded-full bg-surface-low px-3 py-1 text-xs font-semibold text-muted sm:inline">
                {user.name}
              </span>
            ) : null}
            <button
              type="button"
              onClick={handleLogout}
              className="ml-1 rounded-md px-3 py-2 text-sm font-semibold text-muted hover:bg-surface-low hover:text-ink"
            >
              Log out
            </button>
          </nav>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8 md:px-8">
        <Outlet />
      </main>
    </div>
  )
}
