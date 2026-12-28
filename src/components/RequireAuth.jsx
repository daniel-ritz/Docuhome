import { lazy, Suspense } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useData } from '../context/DataContext.jsx'
import { hasAccount } from '../lib/returning.js'

const LandingPage = lazy(() => import('../pages/LandingPage.jsx'))

// מי שלא מחובר עובר למסך הכניסה, ואחרי הכניסה חוזר לעמוד שביקש.
// מבקר חדש שפתח את דף הבית רואה קודם את דף הנחיתה.
export default function RequireAuth() {
  const { ready } = useData()
  const location = useLocation()
  if (ready) return <Outlet />
  if (location.pathname === '/' && !hasAccount())
    return (
      <Suspense fallback={null}>
        <LandingPage />
      </Suspense>
    )
  return <Navigate to="/login" replace state={{ from: location }} />
}
