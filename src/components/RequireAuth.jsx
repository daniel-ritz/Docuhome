import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useData } from '../context/DataContext.jsx'

// מי שלא מחובר עובר למסך הכניסה, ואחרי הכניסה חוזר לעמוד שביקש
export default function RequireAuth() {
  const { ready } = useData()
  const location = useLocation()
  if (!ready) return <Navigate to="/login" replace state={{ from: location }} />
  return <Outlet />
}
