import { createFeedbackRecord, getStudentResources, updateStudentResource } from '../repositories/resourceRepository.js'

const STUDENT_KEYS = [
  'reportFilterOptions',
  'reportListData',
  'reportDetailData',
  'questionAnalysisData',
  'errorBookFilterOptions',
  'errorQuestionListData',
  'taskFilterOptions',
  'taskListData',
  'studentProfile',
  'helpArticles',
]

async function loadStudentData() {
  return getStudentResources(STUDENT_KEYS)
}

async function persistStudentData(resources, key, data) {
  resources[key] = data
  await updateStudentResource(key, data)
}

const normalizeText = value => (typeof value === 'string' ? value.trim() : '')

function buildRetrySubmission(payload = {}) {
  const answer = normalizeText(payload.answer)
  const note = normalizeText(payload.note)
  const masteryLevel = normalizeText(payload.masteryLevel) || '未填写'
  const summary = normalizeText(payload.summary) || '已完成针对训练'
  const mistakeTags = Array.isArray(payload.mistakeTags)
    ? payload.mistakeTags.map(tag => normalizeText(tag)).filter(Boolean)
    : []

  return {
    summary,
    answer,
    note,
    masteryLevel,
    mistakeTags,
    submittedAt: new Date().toISOString(),
  }
}

function validateRetrySubmission(payload = {}) {
  const answer = normalizeText(payload.answer)
  const note = normalizeText(payload.note)
  const summary = normalizeText(payload.summary) || '已完成针对训练'

  if (!answer) {
    return { valid: false, message: '请先填写本题的作答思路。' }
  }

  if (!note) {
    return { valid: false, message: '请补充训练记录后再提交。' }
  }

  if (summary === '仍需继续练习' && !payload.mistakeTags?.length) {
    return { valid: false, message: '若仍需继续练习，请至少勾选一个易错点。' }
  }

  return { valid: true }
}

function buildTaskExecutionSubmission(payload = {}) {
  const summary = normalizeText(payload.summary) || '本次任务已完成'
  const note = normalizeText(payload.note)
  const answer = normalizeText(payload.answer)
  const blocker = normalizeText(payload.blocker)
  const confidenceLevel = normalizeText(payload.confidenceLevel) || '中'

  return {
    summary,
    note,
    answer,
    blocker,
    confidenceLevel,
    submittedAt: new Date().toISOString(),
  }
}

function validateTaskExecutionSubmission(payload = {}) {
  const note = normalizeText(payload.note)
  const answer = normalizeText(payload.answer)
  const summary = normalizeText(payload.summary) || '本次任务已完成'
  const blocker = normalizeText(payload.blocker)

  if (!answer) {
    return { valid: false, message: '请先填写本次任务的作答或处理结果。' }
  }

  if (!note) {
    return { valid: false, message: '请补充执行记录后再提交。' }
  }

  if (summary === '仍需继续处理' && !blocker) {
    return { valid: false, message: '若仍需继续处理，请填写当前卡点。' }
  }

  return { valid: true }
}

const getQuestion = (resources, reportId, questionId) =>
  resources.questionAnalysisData?.[reportId]?.questions?.find(item => String(item.id) === String(questionId)) || null

export async function getStudentHomeSummary() {
  const resources = await loadStudentData()
  const reportList = resources.reportListData || []
  const taskList = resources.taskListData || []
  const errorList = resources.errorQuestionListData || []

  const latestReport = reportList[0] || null
  const activeTasks = taskList.filter(item => item.status !== '已完成')
  const pendingReviewQuestions = errorList.filter(item => item.masteryStatus === '需复盘')
  const weakSubjectMap = pendingReviewQuestions.reduce((acc, item) => {
    acc[item.subject] = (acc[item.subject] || 0) + 1
    return acc
  }, {})
  const weakSubject = Object.entries(weakSubjectMap).sort((a, b) => b[1] - a[1])[0]?.[0] || '暂无'

  return {
    latestReport,
    taskSummary: { total: activeTasks.length, items: activeTasks.slice(0, 2) },
    errorBookSummary: {
      pendingCount: pendingReviewQuestions.length,
      weakSubject,
      latestQuestion: pendingReviewQuestions[0] || errorList[0] || null,
    },
  }
}

export async function getStudentReportFilters() {
  const resources = await loadStudentData()
  return resources.reportFilterOptions || {}
}

export async function listStudentReports(filters = {}) {
  const resources = await loadStudentData()
  let filtered = [...(resources.reportListData || [])]
  if (filters.subject && filters.subject !== '全部') {
    filtered = filtered.filter(item => item.subject === filters.subject)
  }
  return { list: filtered, total: filtered.length }
}

export async function getStudentReportDetail(reportId) {
  const resources = await loadStudentData()
  return resources.reportDetailData?.[reportId] || null
}

export async function getStudentQuestionAnalysis(reportId) {
  const resources = await loadStudentData()
  return resources.questionAnalysisData?.[reportId] || null
}

export async function getStudentOriginalQuestion(reportId, questionId) {
  const resources = await loadStudentData()
  return getQuestion(resources, reportId, questionId)?.originalQuestion || null
}

export async function addStudentQuestionToReview(reportId, questionId) {
  const resources = await loadStudentData()
  const report = resources.questionAnalysisData?.[reportId]
  const question = getQuestion(resources, reportId, questionId)
  if (!report || !question) {
    return null
  }

  question.addedToReview = true
  if (question.status === '待练习' || question.status === '已完成') {
    question.status = '需复盘'
  }

  const errorList = [...(resources.errorQuestionListData || [])]
  const existingError = errorList.find(item => String(item.reportId) === String(reportId) && item.questionTitle === question.title)

  if (existingError) {
    existingError.masteryStatus = '需复盘'
    existingError.suggestion = question.analysis
    existingError.knowledgePoint = question.knowledgePoint
    existingError.subject = report.subject
    existingError.sourceName = report.examName
    existingError.sourceType = '考试'
    existingError.questionId = question.id
  } else {
    const nextId = errorList.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1
    errorList.unshift({
      id: nextId,
      questionId: question.id,
      reportId: Number(reportId),
      subject: report.subject,
      sourceType: '考试',
      sourceName: report.examName,
      questionTitle: question.title,
      knowledgePoint: question.knowledgePoint,
      wrongTime: new Date().toISOString().slice(0, 10),
      masteryStatus: '需复盘',
      suggestion: question.analysis,
    })
  }

  await persistStudentData(resources, 'questionAnalysisData', resources.questionAnalysisData)
  await persistStudentData(resources, 'errorQuestionListData', errorList)

  return { success: true, message: '已加入复盘清单' }
}

export async function getStudentErrorFilters() {
  const resources = await loadStudentData()
  return resources.errorBookFilterOptions || {}
}

export async function listStudentErrors(filters = {}) {
  const resources = await loadStudentData()
  let filtered = [...(resources.errorQuestionListData || [])]
  if (filters.reportId) filtered = filtered.filter(item => String(item.reportId) === String(filters.reportId))
  if (filters.subject && filters.subject !== '全部') filtered = filtered.filter(item => item.subject === filters.subject)
  if (filters.sourceType && filters.sourceType !== '全部') filtered = filtered.filter(item => item.sourceType === filters.sourceType)
  return { list: filtered, total: filtered.length }
}

export async function getStudentErrorQuestion(errorId) {
  const resources = await loadStudentData()
  return (resources.errorQuestionListData || []).find(item => String(item.id) === String(errorId)) || null
}

export async function retryStudentErrorQuestion(errorId) {
  const resources = await loadStudentData()
  const errorList = [...(resources.errorQuestionListData || [])]
  const item = errorList.find(entry => String(entry.id) === String(errorId))
  if (!item) return null
  item.masteryStatus = '待练习'
  await persistStudentData(resources, 'errorQuestionListData', errorList)
  return { success: true, message: '已进入再练流程，请继续完成针对训练。' }
}

export async function getStudentRetryTrainingDetail(errorId) {
  const item = await getStudentErrorQuestion(errorId)
  if (!item) return null

  const latestSubmission = item.latestRetrySubmission || null
  const history = Array.isArray(item.retryHistory) ? item.retryHistory : []

  return {
    id: item.id,
    questionId: item.questionId ?? null,
    reportId: item.reportId,
    questionTitle: item.questionTitle,
    subject: item.subject,
    sourceName: item.sourceName,
    knowledgePoint: item.knowledgePoint,
    focus: item.suggestion,
    questionStem: `${item.questionTitle}：请结合“${item.knowledgePoint}”重新完成本题，并说明你的关键解题步骤。`,
    mistakeTags: ['审题不清', '公式使用错误', '步骤不完整', '计算失误'],
    steps: ['先回顾本题对应知识点与解题框架。', '对照解析重新理解关键失分点。', '完成一轮针对性再练，并记录新的疑问。'],
    completionHint: '完成后可返回错题本继续复盘其他题目。',
    lastTrainingSummary: latestSubmission?.summary || null,
    lastTrainingNote: latestSubmission?.note || null,
    lastMasteryLevel: latestSubmission?.masteryLevel || null,
    lastMistakeTags: latestSubmission?.mistakeTags || [],
    latestAnswer: latestSubmission?.answer || '',
    history,
  }
}

export async function submitStudentRetryTraining(errorId, payload = {}) {
  const validation = validateRetrySubmission(payload)
  if (!validation.valid) {
    return { valid: false, message: validation.message }
  }

  const resources = await loadStudentData()
  const errorList = [...(resources.errorQuestionListData || [])]
  const item = errorList.find(entry => String(entry.id) === String(errorId))
  if (!item) return null

  const submission = buildRetrySubmission(payload)
  item.retryHistory = [...(Array.isArray(item.retryHistory) ? item.retryHistory : []), submission]
  item.latestRetrySubmission = submission
  item.masteryStatus = submission.summary === '仍需继续练习' ? '待练习' : '已完成'
  item.suggestion = `自评掌握度：${submission.masteryLevel}；易错点：${submission.mistakeTags.join('、') || '未勾选'}；训练记录：${submission.note || '未填写'}`
  await persistStudentData(resources, 'errorQuestionListData', errorList)

  return {
    valid: true,
    success: true,
    status: item.masteryStatus,
    latestRetrySubmission: submission,
    message: `已提交本轮训练结果：${submission.summary}。`,
  }
}

export async function getStudentTaskFilters() {
  const resources = await loadStudentData()
  return resources.taskFilterOptions || {}
}

export async function listStudentTasks(filters = {}) {
  const resources = await loadStudentData()
  let filtered = [...(resources.taskListData || [])]
  if (filters.category && filters.category !== '全部') filtered = filtered.filter(item => item.category === filters.category)
  if (filters.status && filters.status !== '全部') filtered = filtered.filter(item => item.status === filters.status)
  return { list: filtered, total: filtered.length }
}

export async function getStudentTask(taskId) {
  const resources = await loadStudentData()
  return (resources.taskListData || []).find(item => String(item.id) === String(taskId)) || null
}

export async function continueStudentTask(taskId) {
  const task = await getStudentTask(taskId)
  if (!task) return null
  return { success: true, message: `已进入“${task.title}”的处理流程。` }
}

export async function getStudentTaskExecutionDetail(taskId) {
  const task = await getStudentTask(taskId)
  if (!task) return null

  const latestExecution = task.latestExecutionSubmission || null
  const history = Array.isArray(task.executionHistory) ? task.executionHistory : []

  return {
    id: task.id,
    title: task.title,
    subject: task.subject,
    category: task.category,
    publishTime: task.publishTime,
    goal: task.detail?.goal || '完成本次任务并记录关键收获。',
    teacherTip: task.detail?.teacherTip || '按步骤完成当前任务。',
    nextAction: task.detail?.nextAction || '继续处理',
    steps: ['先阅读任务目标与教师提示。', '按当前任务要求完成作答或训练。', '完成后记录结果并进入后续复盘或报告查看。'],
    currentStatus: task.status,
    lastExecutionSummary: latestExecution?.summary || null,
    lastExecutionNote: latestExecution?.note || null,
    lastConfidenceLevel: latestExecution?.confidenceLevel || null,
    lastBlocker: latestExecution?.blocker || '',
    latestAnswer: latestExecution?.answer || '',
    history,
  }
}

export async function submitStudentTaskExecution(taskId, payload = {}) {
  const validation = validateTaskExecutionSubmission(payload)
  if (!validation.valid) {
    return { valid: false, message: validation.message }
  }

  const resources = await loadStudentData()
  const taskList = [...(resources.taskListData || [])]
  const task = taskList.find(item => String(item.id) === String(taskId))
  if (!task) return null

  const submission = buildTaskExecutionSubmission(payload)
  task.executionHistory = [...(Array.isArray(task.executionHistory) ? task.executionHistory : []), submission]
  task.latestExecutionSubmission = submission
  task.status = submission.summary === '仍需继续处理' ? '待完成' : '已完成'
  task.summary = submission.summary === '仍需继续处理'
    ? `任务仍在推进中：${submission.blocker || '请继续补充处理记录。'}`
    : `最近一次提交：${submission.note}`
  await persistStudentData(resources, 'taskListData', taskList)

  return {
    valid: true,
    success: true,
    status: task.status,
    latestExecutionSubmission: submission,
    message: `已提交任务执行结果：${submission.summary}。`,
  }
}

export async function getStudentProfile() {
  const resources = await loadStudentData()
  return resources.studentProfile || null
}

export async function updateStudentProfile(data = {}) {
  const resources = await loadStudentData()
  const profile = { ...(resources.studentProfile || {}) }
  const updatableFields = ['notifyHomework', 'notifyReport', 'notifyReview', 'notifySystem', 'targetSubject', 'strengthTypes', 'weeklyHours', 'reviewCycle']
  updatableFields.forEach(field => {
    if (data[field] !== undefined) profile[field] = data[field]
  })
  await persistStudentData(resources, 'studentProfile', profile)
  return profile
}

export async function listStudentHelpArticles() {
  const resources = await loadStudentData()
  return resources.helpArticles || []
}

export async function createStudentFeedback(userId, payload = {}) {
  if (!payload?.content?.trim()) {
    return { valid: false, message: '请填写反馈内容后再提交。' }
  }

  await createFeedbackRecord({
    userId: userId ? BigInt(userId) : null,
    type: payload.type || '其他',
    content: payload.content.trim(),
    contact: payload.contact || '',
  })

  return { valid: true, message: '反馈已提交成功！我们会尽快处理。' }
}
