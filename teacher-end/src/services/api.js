const API_BASE = '/api'
const TEACHER_TOKEN_KEY = 'teacher-end-token'
const TEACHER_LOGIN_ENDPOINT = '/auth/login'

// Auto-login with teacher credentials for development
async function loginTeacher() {
  const response = await fetch(`${API_BASE}${TEACHER_LOGIN_ENDPOINT}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'teacher001', password: '123456' }),
  })
  const result = await response.json()
  const token = result.data?.token || result.token
  if (!token) {
    throw new Error('教师登录失败')
  }
  localStorage.setItem(TEACHER_TOKEN_KEY, token)
  return token
}

let authPromise = null
async function ensureTeacherToken(force = false) {
  const existing = localStorage.getItem(TEACHER_TOKEN_KEY)
  if (existing && !force) return existing

  if (!authPromise) {
    authPromise = loginTeacher().finally(() => { authPromise = null })
  }
  return authPromise
}

async function request(url, options = {}) {
  const token = await ensureTeacherToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  }

  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`)
  }

  const result = await response.json()
  if (result.code === 401) {
    localStorage.removeItem(TEACHER_TOKEN_KEY)
    const newToken = await ensureTeacherToken(true)
    headers.Authorization = `Bearer ${newToken}`
    const retryResponse = await fetch(`${API_BASE}${url}`, { ...options, headers })
    return (await retryResponse.json()).data
  }

  return result.data !== undefined ? result.data : result
}

export const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms))

export async function fetchCurrentUser() {
  return request('/me')
}

export async function fetchClassActivity(params = {}) {
  const query = new URLSearchParams(params).toString()
  return request(`/classes/activity${query ? `?${query}` : ''}`)
}

export async function fetchDashboardSummary() {
  return request('/dashboard/summary')
}

export async function fetchExamFilters() {
  return request('/exams/filters')
}

export async function fetchExamList(params = {}) {
  const query = new URLSearchParams()
  if (params.grade) query.set('grade', params.grade)
  if (params.subject) query.set('subject', params.subject)
  if (params.reportType) query.set('reportType', params.reportType)
  if (params.class) {
    if (Array.isArray(params.class)) {
      query.set('class', params.class.join(','))
    } else {
      query.set('class', params.class)
    }
  }
  const qs = query.toString()
  return request(`/exams${qs ? `?${qs}` : ''}`)
}

export async function fetchExamReport(id) {
  return request(`/exams/${id}/report`)
}

export async function fetchExamGrading(type) {
  return request(`/exams/grading?type=${type || 'pending'}`)
}

export async function fetchPracticeList(params = {}) {
  const query = new URLSearchParams(params).toString()
  return request(`/practices${query ? `?${query}` : ''}`)
}

export async function fetchPracticeDetail(id) {
  return request(`/practices/${id}`)
}

export async function fetchPracticeMonthly(params = {}) {
  const query = new URLSearchParams(params).toString()
  return request(`/practices/monthly${query ? `?${query}` : ''}`)
}

export async function fetchSchoolPaperList(params = {}) {
  const query = new URLSearchParams(params).toString()
  return request(`/school-papers${query ? `?${query}` : ''}`)
}

export async function fetchSchoolPaperDetail(id) {
  return request(`/school-papers/${id}`)
}

export async function fetchHomeworkReports(params = {}) {
  const query = new URLSearchParams(params).toString()
  return request(`/homeworks/reports${query ? `?${query}` : ''}`)
}

export async function fetchHomeworkPublishList(params = {}) {
  const query = new URLSearchParams()
  if (params.subject) query.set('subject', params.subject)
  if (params.type) query.set('type', params.type)
  if (params.status) query.set('status', params.status)
  const qs = query.toString()
  return request(`/homeworks/publish${qs ? `?${qs}` : ''}`)
}

export async function fetchHomeworkFilters() {
  return request('/homeworks/filters')
}

export const __teacherApiTestUtils = {
  clearTeacherToken() {
    localStorage.removeItem(TEACHER_TOKEN_KEY)
  },
}

// Re-export mock data for compatibility
export { testReportData, examGradingData, filterOptions } from './mock/examMock.js'
export { homeworkReportData, homeworkPublishData, homeworkFilterOptions } from './mock/homeworkMock.js'
