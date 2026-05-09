import { Router } from 'express'
import { authMiddleware } from '../utils/jwt.js'
import { error, notFound, res as sendSuccess } from '../utils/response.js'
import {
  getTeacherClassActivity,
  getTeacherDashboardSummary,
  getTeacherExamFilters,
  getTeacherExamGrading,
  getTeacherExamList,
  getTeacherExamReport,
  getTeacherHomeworkFilters,
  getTeacherHomeworkPublish,
  getTeacherHomeworkReports,
  getTeacherMe,
  getTeacherPracticeDetail,
  getTeacherPracticeMonthly,
  getTeacherPractices,
  getTeacherSchoolPaperDetail,
  getTeacherSchoolPapers,
} from '../services/teacherAppService.js'

const router = Router()

router.use(authMiddleware)

router.get('/me', async (req, res) => {
  const profile = await getTeacherMe(req.user)
  if (!profile) {
    return notFound(res, '教师信息不存在')
  }

  sendSuccess(res, profile)
})

router.get('/classes/activity', async (req, res) => {
  const data = await getTeacherClassActivity(req.user, req.query)
  sendSuccess(res, data)
})

router.get('/dashboard/summary', async (_req, res) => {
  sendSuccess(res, await getTeacherDashboardSummary())
})

router.get('/exams/filters', async (_req, res) => {
  sendSuccess(res, await getTeacherExamFilters())
})

router.get('/exams', async (req, res) => {
  sendSuccess(res, await getTeacherExamList(req.query))
})

router.get('/exams/:id/report', async (req, res) => {
  const exam = await getTeacherExamReport(req.params.id)
  if (!exam) {
    return notFound(res, '考试报告不存在')
  }

  sendSuccess(res, exam)
})

router.get('/exams/grading', async (req, res) => {
  sendSuccess(res, await getTeacherExamGrading(req.query.type))
})

router.get('/practices', async (_req, res) => {
  sendSuccess(res, await getTeacherPractices())
})

router.get('/practices/monthly', async (_req, res) => {
  sendSuccess(res, await getTeacherPracticeMonthly())
})

router.get('/practices/:id', async (req, res) => {
  const practice = await getTeacherPracticeDetail(req.params.id)
  if (!practice) {
    return notFound(res, '练习不存在')
  }

  sendSuccess(res, practice)
})

router.get('/school-papers', async (_req, res) => {
  sendSuccess(res, await getTeacherSchoolPapers())
})

router.get('/school-papers/:id', async (req, res) => {
  const paper = await getTeacherSchoolPaperDetail(req.params.id)
  if (!paper) {
    return notFound(res, '校本卷不存在')
  }

  sendSuccess(res, paper)
})

router.get('/homeworks/reports', async (req, res) => {
  sendSuccess(res, await getTeacherHomeworkReports(req.query))
})

router.get('/homeworks/publish', async (req, res) => {
  sendSuccess(res, await getTeacherHomeworkPublish(req.query))
})

router.get('/homeworks/filters', async (_req, res) => {
  sendSuccess(res, await getTeacherHomeworkFilters())
})

router.use((_req, res) => {
  error(res, '教师端接口不存在', 404)
})

export default router
