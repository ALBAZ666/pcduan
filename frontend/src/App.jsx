import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './utils/auth'
import LoginPage from './pages/LoginPage'
import HomeEditPage from './pages/HomeEditPage'
import SceneryPage from './pages/SceneryPage'
import ReportsPage from './pages/ReportsPage'
import ReportNewPage from './pages/ReportNewPage'
import ReportEditPage from './pages/ReportEditPage'

function PrivateRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--color-warm-gray)' }}>
        <p className="text-text-400">加载中...</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return children
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--color-text-900)' }}>
        <p className="text-text-400">加载中...</p>
      </div>
    )
  }

  if (user) {
    return <Navigate to="/home-edit" replace />
  }

  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/home-edit" element={<PrivateRoute><HomeEditPage /></PrivateRoute>} />
      <Route path="/scenery" element={<PrivateRoute><SceneryPage /></PrivateRoute>} />
      <Route path="/reports" element={<PrivateRoute><ReportsPage /></PrivateRoute>} />
      <Route path="/reports/new" element={<PrivateRoute><ReportNewPage /></PrivateRoute>} />
      <Route path="/reports/:id/edit" element={<PrivateRoute><ReportEditPage /></PrivateRoute>} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
