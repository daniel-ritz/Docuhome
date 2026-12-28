import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout.jsx'
import RequireAuth from './components/RequireAuth.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { DataProvider } from './context/DataContext.jsx'
import { FaceSetupProvider } from './context/FaceSetupContext.jsx'
import { ToastProvider } from './context/ToastContext.jsx'
import { useLang } from './lib/appearance.js'
import AddProductPage from './pages/AddProductPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import DocumentsPage from './pages/DocumentsPage.jsx'
import EditProductPage from './pages/EditProductPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import PhoneCapturePage from './pages/PhoneCapturePage.jsx'
import PhoneLoginPage from './pages/PhoneLoginPage.jsx'
import ProductPage from './pages/ProductPage.jsx'
import RemindersPage from './pages/RemindersPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'

const LandingPage = lazy(() => import('./pages/LandingPage.jsx'))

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
  useLang() // החלפת שפה מציירת מחדש את כל המסכים
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          {/* דפים שנפתחים בטלפון מסריקת QR. הם לא נוגעים בחשבון שמחובר בטלפון. */}
          <Route path="/phone-login" element={<PhoneLoginPage />} />
          <Route path="/phone-capture" element={<PhoneCapturePage />} />

          {/* דף הנחיתה, תמיד. בדף הבית הוא מוצג רק למבקר חדש (RequireAuth). */}
          <Route
            path="/welcome"
            element={
              <Suspense fallback={null}>
                <LandingPage />
              </Suspense>
            }
          />

          <Route element={<AccountProviders />}>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<RequireAuth />}>
              <Route element={<AppLayout />}>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/add" element={<AddProductPage />} />
                {/* הסריקה היא חלק ממסך ההוספה. קישורים ישנים ל-/scan ממשיכים לעבוד. */}
                <Route path="/scan" element={<Navigate to="/add" replace />} />
                <Route path="/product/:id" element={<ProductPage />} />
                <Route path="/product/:id/edit" element={<EditProductPage />} />
                <Route path="/documents" element={<DocumentsPage />} />
                <Route path="/reminders" element={<RemindersPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  )
}
