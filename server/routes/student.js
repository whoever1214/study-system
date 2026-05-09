import { Router } from 'express'
import {
  addStudentQuestionToReview,
  continueStudentTask,
  createStudentFeedback,
  getStudentErrorFilters,
  getStudentErrorQuestion,
  getStudentHomeSummary,
  getStudentOriginalQuestion,
  getStudentProfile,
  getStudentQuestionAnalysis,
  getStudentReportDetail,
  getStudentReportFilters,
  getStudentRetryTrainingDetail,
  getStudentTask,
  getStudentTaskExecutionDetail,
  getStudentTaskFilters,
  listStudentErrors,
  listStudentHelpArticles,
  listStudentReports,
  listStudentTasks,
  retryStudentErrorQuestion,
  submitStudentRetryTraining,
  submitStudentTaskExecution,
  updateStudentProfile,
} from '../services/studentAppService.js'
import { authMiddleware } from '../utils/jwt.js'
import { error, forbidden, notFound, res } from '../utils/response.js'

const router = Router()

router.use(authMiddleware)
router.use((req, response, next) => {
  if (req.user?.role !== 'student') {
    return forbidden(response, '仅学生账号可访问学生端接口')
  }

  next()
})

router.get('/home/summary', async (req, response) => {
  res(response, await getStudentHomeSummary())
})

router.get('/reports/filters', async (req, response) => {
  res(response, await getStudentReportFilters())
})

router.get('/reports', async (req, response) => {
  res(response, await listStudentReports(req.query))
})

router.get('/reports/:reportId', async (req, response) => {
  const report = await getStudentReportDetail(req.params.reportId)
  if (!report) {
    return notFound(response, '报告不存在')
  }

  res(response, report)
})

router.get('/reports/:reportId/questions/analysis', async (req, response) => {
  const analysis = await getStudentQuestionAnalysis(req.params.reportId)
  if (!analysis) {
    return notFound(response, '试题解析不存在')
  }

  res(response, analysis)
})

router.get('/reports/:reportId/questions/:questionId', async (req, response) => {
  const question = await getStudentOriginalQuestion(req.params.reportId, req.params.questionId)
  if (!question) {
    return notFound(response, '原题内容不存在')
  }

  res(response, question)
})

router.post('/reports/:reportId/questions/:questionId/review', async (req, response) => {
  const result = await addStudentQuestionToReview(req.params.reportId, req.params.questionId)
  if (!result) {
    return notFound(response, '未找到对应题目')
  }

  res(response, result, result.message)
})

router.get('/error-book/filters', async (req, response) => {
  res(response, await getStudentErrorFilters())
})

router.get('/error-book', async (req, response) => {
  res(response, await listStudentErrors(req.query))
})

router.get('/error-book/:errorId', async (req, response) => {
  const errorQuestion = await getStudentErrorQuestion(req.params.errorId)
  if (!errorQuestion) {
    return notFound(response, '错题不存在')
  }

  res(response, errorQuestion)
})

router.post('/error-book/:errorId/retry', async (req, response) => {
  const result = await retryStudentErrorQuestion(req.params.errorId)
  if (!result) {
    return notFound(response, '未找到对应错题')
  }

  res(response, result, result.message)
})

router.get('/error-book/:errorId/retry-training', async (req, response) => {
  const trainingDetail = await getStudentRetryTrainingDetail(req.params.errorId)
  if (!trainingDetail) {
    return notFound(response, '训练题目不存在')
  }

  res(response, trainingDetail)
})

router.post('/error-book/:errorId/retry-training/submit', async (req, response) => {
  const result = await submitStudentRetryTraining(req.params.errorId, req.body)
  if (!result) {
    return notFound(response, '未找到对应训练题目')
  }

  if (result.valid === false) {
    return error(response, result.message, 400)
  }

  res(response, result, result.message)
})

router.get('/tasks/filters', async (req, response) => {
  res(response, await getStudentTaskFilters())
})

router.get('/tasks', async (req, response) => {
  res(response, await listStudentTasks(req.query))
})

router.get('/tasks/:taskId', async (req, response) => {
  const task = await getStudentTask(req.params.taskId)
  if (!task) {
    return notFound(response, '任务不存在')
  }

  res(response, task)
})

router.post('/tasks/:taskId/continue', async (req, response) => {
  const result = await continueStudentTask(req.params.taskId)
  if (!result) {
    return notFound(response, '未找到对应任务')
  }

  res(response, result, result.message)
})

router.get('/tasks/:taskId/execution', async (req, response) => {
  const executionDetail = await getStudentTaskExecutionDetail(req.params.taskId)
  if (!executionDetail) {
    return notFound(response, '任务执行详情不存在')
  }

  res(response, executionDetail)
})

router.post('/tasks/:taskId/execution/submit', async (req, response) => {
  const result = await submitStudentTaskExecution(req.params.taskId, req.body)
  if (!result) {
    return notFound(response, '未找到对应任务')
  }

  if (result.valid === false) {
    return error(response, result.message, 400)
  }

  res(response, result, result.message)
})

router.get('/profile', async (req, response) => {
  res(response, await getStudentProfile())
})

router.patch('/profile', async (req, response) => {
  const profile = await updateStudentProfile(req.body || {})
  res(response, profile, '资料更新成功')
})

router.get('/help/articles', async (req, response) => {
  res(response, await listStudentHelpArticles())
})

router.post('/feedback', async (req, response) => {
  const result = await createStudentFeedback(req.user?.id, req.body)
  if (!result.valid) {
    return error(response, result.message, 400)
  }

  res(response, { success: true }, result.message)
})

export default router
