import API from './auth'

// Teacher
export const uploadPDF           = (data)      => API.post('/exams/upload-pdf/', data)
export const generateQuestions   = (data)      => API.post('/exams/generate-questions/', data)
export const createTest          = (data)      => API.post('/exams/create/', data)
export const getMyTests          = ()          => API.get('/exams/my-tests/')
export const getTestsByStatus    = ()          => API.get('/exams/by-status/')
export const getTestHistory      = (params)    => API.get('/exams/history/', { params })
export const getTestDetail       = (id)        => API.get(`/exams/${id}/`)
export const scheduleTest        = (id, data)  => API.post(`/exams/${id}/schedule/`, data)
export const deleteTest          = (id)        => API.delete(`/exams/${id}/delete/`)
export const getDraftTest        = (id)        => API.get(`/exams/${id}/draft/`)
export const updateDraftTest     = (id, data)  => API.patch(`/exams/${id}/update/`, data)
export const updateQuestion      = (id, data)  => API.patch(`/exams/question/${id}/update/`, data)
export const deleteQuestion      = (id)        => API.delete(`/exams/question/${id}/delete/`)
export const getStudentByRoll    = (roll)      => API.get('/exams/student/result-by-roll/', { params: { roll_number: roll } })

// Student
export const getAvailableTests   = ()          => API.get('/exams/student/available/')
export const startTest           = (id)        => API.post(`/exams/student/${id}/start/`)
export const saveAnswer          = (aid, data) => API.post(`/exams/student/attempt/${aid}/save/`, data)
export const submitTest          = (aid, data) => API.post(`/exams/student/attempt/${aid}/submit/`, data)
export const getTestResult       = (aid)       => API.get(`/exams/student/attempt/${aid}/result/`)
export const getStudentHistory   = ()          => API.get('/exams/student/results/history/')

// Notices
export const getNotices          = ()          => API.get('/exams/notices/')
export const postNotice          = (data)      => API.post('/exams/notices/', data)
export const deleteNotice        = (id)        => API.delete(`/exams/notices/${id}/delete/`)


// Monitoring
export const getLiveTestsSummary = ()       => API.get('/exams/monitor/live/')
export const getLiveMonitor      = (testId) => API.get(`/exams/monitor/${testId}/`)
export const pingServer          = (attemptId, data) => API.post(`/exams/student/attempt/${attemptId}/ping/`, data)