import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import { DataProvider } from './context/DataContext.jsx'
import { FaceSetupProvider } from './context/FaceSetupContext.jsx'
import { ToastProvider } from './context/ToastContext.jsx'
import LoginPage from './pages/LoginPage.jsx'

function AccountProviders() {
  return (
    <AuthProvider>
      <DataProvider>
        <FaceSetupProvider>
          <Outlet />
        </FaceSetupProvider>
      </DataProvider>
    </AuthProvider>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>

          <Route element={<AccountProviders />}>
            <Route path="/login" element={<LoginPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  )
}
