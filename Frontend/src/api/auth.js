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