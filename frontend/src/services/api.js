import axios from 'axios'
import useStore from '../store/useStore'

const api = axios.create({
  baseURL: 'http://localhost:8000',
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor — attach Bearer token
api.interceptors.request.use(
  (config) => {
    const token = useStore.getState().token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor — handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      useStore.getState().logout()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ─── Auth API ───────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data),
  forgotPassword: (data) => api.post('/api/auth/forgot-password', data),
  resetPassword: (data) => api.post('/api/auth/reset-password', data),
  me: () => api.get('/api/auth/me'),
}

// ─── Resume API ──────────────────────────────────────────────────────────────
export const resumeAPI = {
  upload: (formData) =>
    api.post('/api/resume/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  list: () => api.get('/api/resume'),
  get: (id) => api.get(`/api/resume/${id}`),
  delete: (id) => api.delete(`/api/resume/${id}`),
  download: (id) => api.get(`/api/resume/${id}/download`, { responseType: 'blob' }),
}

// ─── Analysis API ────────────────────────────────────────────────────────────
export const analysisAPI = {
  atsScore: (resumeId) => api.post('/api/analysis/ats-score', { resume_id: resumeId }),
  jdMatch: (data) => api.post('/api/analysis/jd-match', data),
  getByResume: (resumeId) => api.get(`/api/analysis/resume/${resumeId}`),
}

// ─── AI API ──────────────────────────────────────────────────────────────────
export const aiAPI = {
  recommendations: (data) => api.post('/api/ai/recommendations', data),
  selfIntro: (data) => api.post('/api/ai/self-intro', data),
  rolePrediction: (data) => api.post('/api/ai/role-prediction', data),
  careerRoadmap: (data) => api.post('/api/ai/career-roadmap', data),
  resumeImprove: (data) => api.post('/api/ai/resume-improve', data),
}

// ─── Builder API ─────────────────────────────────────────────────────────────
export const builderAPI = {
  generate: (data) => api.post('/api/builder/generate', data),
  list: () => api.get('/api/builder'),
  get: (id) => api.get(`/api/builder/${id}`),
  delete: (id) => api.delete(`/api/builder/${id}`),
}

// ─── Interview API ───────────────────────────────────────────────────────────
export const interviewAPI = {
  prepare: (data) => api.post('/api/interview/prepare', data),
  companyFaqs: (data) => api.post('/api/interview/company-faqs', data),
  hrQuestions: (data) => api.post('/api/interview/hr-questions', data),
  technicalQuestions: (data) => api.post('/api/interview/technical-questions', data),
}

// ─── User API ────────────────────────────────────────────────────────────────
export const userAPI = {
  dashboard: () => api.get('/api/user/dashboard'),
  updateProfile: (data) => api.put('/api/user/profile', data),
  changePassword: (data) => api.put('/api/user/change-password', data),
}

export default api
