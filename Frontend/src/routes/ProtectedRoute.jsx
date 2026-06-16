import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth()

  if (loading) return (
    <div style={{ minHeight:'100vh', background:'#0c0e14',
      display:'flex', alignItems:'center', justifyContent:'center' }}>
      <p style={{ color:'rgba(255,255,255,0.4)', fontFamily:'sans-serif' }}>Loading...</p>
    </div>
  )

  if (!user) return <Navigate to="/login" replace/>

  if (role && user.role !== role && !user.is_superuser) {
    // Redirect to correct dashboard
    if (user.role === 'teacher') return <Navigate to="/teacher/dashboard" replace/>
    if (user.role === 'student') return <Navigate to="/student/dashboard" replace/>
    if (user.role === 'admin')   return <Navigate to="/admin/dashboard"   replace/>
    return <Navigate to="/login" replace/>
  }

  return children
}