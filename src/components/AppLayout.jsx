import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import BottomNav from './BottomNav.jsx'
import MobileHeader from './MobileHeader.jsx'
import Sidebar from './Sidebar.jsx'

export default function AppLayout() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="app-bg mx-auto flex min-h-screen max-w-[1440px]">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileHeader />
        <main className="flex min-w-0 flex-1 flex-col gap-lg p-page pb-[calc(7rem+env(safe-area-inset-bottom))] lg:pb-page">
          {/* כל מסך נכנס בתנועה רכה */}
          <div key={pathname} className="page-enter flex min-w-0 flex-col gap-lg">
            <Outlet />
          </div>
        </main>
        <BottomNav />
      </div>
    </div>
  )
}
