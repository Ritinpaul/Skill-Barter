import { Navigate, Outlet } from 'react-router-dom'

import { useAuth } from '../context/AuthContext.jsx'

const ProtectedRoute = () => {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="p-6 text-center text-slate-600">Loading...</div>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
