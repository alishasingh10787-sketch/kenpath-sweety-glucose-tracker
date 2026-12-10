import { useSelector } from 'react-redux'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { UserRole } from '../constants/roles'

export default function ProtectedRoute({ role }) {
  const { user, accessToken } = useSelector((state) => state.auth)
  const location = useLocation()

  if (!user || !accessToken) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (role && user.role !== role) {
    return (
      <Navigate
        to={user.role === UserRole.DOCTOR ? '/doctor' : '/readings'}
        replace
      />
    )
  }

  return <Outlet />
}
