import { useSelector } from 'react-redux'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { UserRole } from '../constants/roles'
import { getAccessToken } from '../utils/authStorage'

export default function ProtectedRoute({ role }) {
  const user = useSelector((state) => state.auth.user)
  const location = useLocation()

  if (!user || !getAccessToken()) {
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
