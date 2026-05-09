const DEFAULT_API_BASE_URL = ''
const STUDENT_TOKEN_KEY = 'student-end-token'
const STUDENT_LOGIN_ENDPOINT = '/api/auth/login'
const STUDENT_API_PREFIX = '/api/student'
const DEFAULT_STUDENT_CREDENTIALS = {
  username: 'student001',
  password: '123456'
}

const getStorage = () => {
  if (typeof globalThis === 'undefined' || !globalThis.localStorage) {
    return null
  }

  return globalThis.localStorage
}

const getApiBaseUrl = () => {
  const envBase = typeof import.meta !== 'undefined' ? import.meta.env?.VITE_API_BASE_URL : undefined
  return envBase || DEFAULT_API_BASE_URL
}

const joinUrl = (path) => {
  const baseUrl = getApiBaseUrl()
  return `${baseUrl}${path}`
}

const buildQueryString = (params = {}) => {
  const searchParams = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') {
      return
    }

    searchParams.append(key, String(value))
  })

  const query = searchParams.toString()
  return query ? `?${query}` : ''
}

const readStudentToken = () => getStorage()?.getItem(STUDENT_TOKEN_KEY) || ''

const saveStudentToken = (token) => {
  if (!token) {
    return
  }

  getStorage()?.setItem(STUDENT_TOKEN_KEY, token)
}

const clearStudentToken = () => {
  getStorage()?.removeItem(STUDENT_TOKEN_KEY)
}

const requestJson = async (path, options = {}) => {
  const response = await fetch(joinUrl(path), {
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {})
    },
    ...options
  })

  const payload = await response.json().catch(() => null)

  if (!response.ok || !payload || payload.code !== 200) {
    const message = payload?.message || `请求失败：${response.status}`
    const error = new Error(message)
    error.status = response.status
    error.payload = payload
    throw error
  }

  return payload
}

let authPromise = null

const loginStudent = async () => {
  const payload = await requestJson(STUDENT_LOGIN_ENDPOINT, {
    method: 'POST',
    body: JSON.stringify(DEFAULT_STUDENT_CREDENTIALS)
  })

  const token = payload.data?.token || ''
  if (!token) {
    throw new Error('学生登录成功但未返回 token')
  }

  saveStudentToken(token)
  return token
}

const ensureStudentToken = async (forceRefresh = false) => {
  const cachedToken = !forceRefresh ? readStudentToken() : ''
  if (cachedToken) {
    return cachedToken
  }

  if (!authPromise) {
    authPromise = loginStudent().finally(() => {
      authPromise = null
    })
  }

  return authPromise
}

const studentRequest = async (path, options = {}, allowRetry = true) => {
  const token = await ensureStudentToken(false)

  try {
    return await requestJson(`${STUDENT_API_PREFIX}${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(options.headers || {})
      }
    })
  } catch (error) {
    if (allowRetry && error.status === 401) {
      clearStudentToken()
      await ensureStudentToken(true)
      return studentRequest(path, options, false)
    }

    throw error
  }
}

const getStudentData = async (path, params = {}) => {
  const payload = await studentRequest(`${path}${buildQueryString(params)}`)
  return payload.data
}

const postStudentData = async (path, body = {}) => {
  const payload = await studentRequest(path, {
    method: 'POST',
    body: JSON.stringify(body)
  })

  if (payload.data && typeof payload.data === 'object' && !Array.isArray(payload.data)) {
    return {
      ...payload.data,
      message: payload.message
    }
  }

  return {
    data: payload.data,
    message: payload.message
  }
}

const patchStudentData = async (path, body = {}) => {
  const payload = await studentRequest(path, {
    method: 'PATCH',
    body: JSON.stringify(body)
  })

  if (payload.data && typeof payload.data === 'object' && !Array.isArray(payload.data)) {
    return {
      ...payload.data,
      message: payload.message
    }
  }

  return payload.data
}

export async function fetchReportFilters() {
  return getStudentData('/reports/filters')
}

export async function fetchReportList(filters = {}) {
  return getStudentData('/reports', filters)
}

export async function fetchReportDetail(id) {
  return getStudentData(`/reports/${id}`)
}

export async function fetchQuestionAnalysis(reportId) {
  return getStudentData(`/reports/${reportId}/questions/analysis`)
}

export async function fetchOriginalQuestion(reportId, questionId) {
  return getStudentData(`/reports/${reportId}/questions/${questionId}`)
}

export async function addQuestionToReview(reportId, questionId) {
  return postStudentData(`/reports/${reportId}/questions/${questionId}/review`)
}

export async function fetchErrorBookFilters() {
  return getStudentData('/error-book/filters')
}

export async function fetchErrorQuestionList(filters = {}) {
  return getStudentData('/error-book', filters)
}

export async function fetchErrorQuestionDetail(errorId) {
  return getStudentData(`/error-book/${errorId}`)
}

export async function retryErrorQuestion(errorId) {
  return postStudentData(`/error-book/${errorId}/retry`)
}

export async function fetchRetryTrainingDetail(errorId) {
  return getStudentData(`/error-book/${errorId}/retry-training`)
}

export async function submitRetryTraining(errorId, payload) {
  return postStudentData(`/error-book/${errorId}/retry-training/submit`, payload)
}

export async function fetchTaskFilters() {
  return getStudentData('/tasks/filters')
}

export async function fetchTaskList(filters = {}) {
  return getStudentData('/tasks', filters)
}

export async function fetchTaskDetail(taskId) {
  return getStudentData(`/tasks/${taskId}`)
}

export async function continueTask(taskId) {
  return postStudentData(`/tasks/${taskId}/continue`)
}

export async function fetchTaskExecutionDetail(taskId) {
  return getStudentData(`/tasks/${taskId}/execution`)
}

export async function submitTaskExecution(taskId, payload) {
  return postStudentData(`/tasks/${taskId}/execution/submit`, payload)
}

export async function fetchHomeSummary() {
  return getStudentData('/home/summary')
}

export async function fetchStudentProfile() {
  return getStudentData('/profile')
}

export async function fetchHelpArticles() {
  return getStudentData('/help/articles')
}

export async function submitFeedback(payload) {
  return postStudentData('/feedback', payload)
}

export async function updateProfile(data) {
  return patchStudentData('/profile', data)
}

export const __studentApiTestUtils = {
  clearStudentToken,
  readStudentToken,
  saveStudentToken
}
