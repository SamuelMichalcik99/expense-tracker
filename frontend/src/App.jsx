import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import TransactionsPage from './pages/TransactionPage.jsx'
import CategoriesPage from './pages/CategoriesPage.jsx'
import AppLayout from './components/AppLayout.jsx'

// Wrapper, ktorý kontroluje token a obalí AppLayout
function ProtectedLayout() {
  const token = localStorage.getItem('token')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  return (
    <AppLayout>
      {/* Toto Outlet tu byť nemusí, AppLayout má svoj vlastný Outlet,
          ale nechávame komponent kvôli čitateľnosti */}
      <Outlet />
    </AppLayout>
  )
}

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected routes – všetko za loginom */}
      <Route element={<ProtectedLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/transactions" element={<TransactionsPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
      </Route>

      {/* fallback – neznáme URL → redirect na / */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App



