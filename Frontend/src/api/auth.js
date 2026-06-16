import axios from 'axios'

const API = axios.create({
  baseURL: 'http://localhost:8000/api'  // ← must be this exact URL
})

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const register       = (data) => API.post('/auth/register/', data)
export const login          = (data) => API.post('/auth/login/', data)
export const getProfile     = ()     => API.get('/auth/profile/')
export const getAcademicData= ()     => API.get('/auth/academic-data/')
export const updateProfile  = (data) => API.patch('/auth/profile/update/', data, {
  headers: { 'Content-Type': 'multipart/form-data' }
})
export const sendOTP        = (data) => API.post('/auth/forgot-password/send-otp/', data)
export const verifyOTP      = (data) => API.post('/auth/forgot-password/verify-otp/', data)
export const resetPassword  = (data) => API.post('/auth/forgot-password/reset/', data)

export default API


// Admin APIs
export const getAdminStats       = ()           => API.get('/auth/admin/stats/')
export const getUniversities     = ()           => API.get('/auth/admin/universities/')
export const createUniversity    = (data)       => API.post('/auth/admin/universities/', data)
export const deleteUniversity    = (id)         => API.delete(`/auth/admin/universities/${id}/`)
export const getColleges         = (params)     => API.get('/auth/admin/colleges/', { params })
export const createCollege       = (data)       => API.post('/auth/admin/colleges/', data)
export const deleteCollege       = (id)         => API.delete(`/auth/admin/colleges/${id}/`)
export const getDepartments      = (params)     => API.get('/auth/admin/departments/', { params })
export const createDepartment    = (data)       => API.post('/auth/admin/departments/', data)
export const deleteDepartment    = (id)         => API.delete(`/auth/admin/departments/${id}/`)
export const getAdminUsers       = (params)     => API.get('/auth/admin/users/', { params })
export const toggleUserActive    = (id, data)   => API.patch(`/auth/admin/users/${id}/`, data)
export const deleteUser          = (id)         => API.delete(`/auth/admin/users/${id}/`)