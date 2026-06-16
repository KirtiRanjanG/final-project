import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './routes/ProtectedRoute'
import Login from './pages/auth/login'
import Register from './pages/auth/register'
import TeacherDashboard from './pages/teacher/Dashboard'
import EditProfile from './pages/shared/EditProfile'
import CreateTest from './pages/teacher/CreateTest'
import StudentDashboard from './pages/student/Dashboard'
import TestInterface    from './pages/student/TestInterface'
import TestResult       from './pages/student/TestResult'
import EditTest from './pages/teacher/EditTest'
import TestResultByTestId from './pages/student/TestResultByTestId'
import LiveMonitor from './pages/teacher/LiveMonitor'


import AdminDashboard from './pages/admin/Dashboard'




export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/teacher/dashboard" element={
            <ProtectedRoute role="teacher"><TeacherDashboard /></ProtectedRoute>
          } />
          <Route path="/student/dashboard" element={
            <ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>
          } />
          <Route path="/teacher/profile/edit" element={
            <ProtectedRoute role="teacher"><EditProfile /></ProtectedRoute>
          } />
          <Route path="/student/profile/edit" element={
            <ProtectedRoute role="student"><EditProfile /></ProtectedRoute>
          } />
          <Route path="/teacher/test/create" element={
             <ProtectedRoute role="teacher"><CreateTest /></ProtectedRoute>
          } />

          <Route path="/student/dashboard" element={
               <ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>
          } />
          <Route path="/student/test/:id" element={
               <ProtectedRoute role="student"><TestInterface /></ProtectedRoute>
          } />
          <Route path="/student/result/:attemptId" element={
               <ProtectedRoute role="student"><TestResult /></ProtectedRoute>
          } />

          <Route path="/teacher/test/edit/:id" element={
               <ProtectedRoute role="teacher"><EditTest /></ProtectedRoute>
          } />


          <Route path="/student/result/test/:testId" element={
               <ProtectedRoute role="student"><TestResultByTestId /></ProtectedRoute>
          } />

          <Route path="/teacher/monitor/:testId" element={
               <ProtectedRoute role="teacher"><LiveMonitor /></ProtectedRoute>
          } />

          <Route path="/admin/dashboard" element={
               <ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>
          } />


        </Routes>

        
      </BrowserRouter>
    </AuthProvider>
  )
}