import { vi } from 'vitest'
import { reportDetailData, reportListData } from '../services/mock/reportMock.js'
import { helpArticles, studentProfile } from '../services/mock/userMock.js'

const clone = (value) => structuredClone(value)

const normalizeText = value => (typeof value === 'string' ? value.trim() : '')

const validateRetrySubmission = (body = {}) => {
  if (!normalizeText(body.answer)) return '请先填写本题的作答思路。'
  if (!normalizeText(body.note)) return '请补充训练记录后再提交。'
  if ((normalizeText(body.summary) || '已完成针对训练') === '仍需继续练习' && !(Array.isArray(body.mistakeTags) && body.mistakeTags.length)) {
    return '若仍需继续练习，请至少勾选一个易错点。'
  }

  return ''
}

const buildRetrySubmission = (body = {}) => ({
  summary: normalizeText(body.summary) || '已完成针对训练',
  masteryLevel: normalizeText(body.masteryLevel) || '未填写',
  mistakeTags: Array.isArray(body.mistakeTags) ? body.mistakeTags.map(tag => normalizeText(tag)).filter(Boolean) : [],
  answer: normalizeText(body.answer),
  note: normalizeText(body.note),
  submittedAt: '2026-05-03T17:00:00.000Z'
})

const validateTaskExecutionSubmission = (body = {}) => {
  if (!normalizeText(body.answer)) return '请先填写本次任务的作答或处理结果。'
  if (!normalizeText(body.note)) return '请补充执行记录后再提交。'
  if ((normalizeText(body.summary) || '本次任务已完成') === '仍需继续处理' && !normalizeText(body.blocker)) {
    return '若仍需继续处理，请填写当前卡点。'
  }

  return ''
}

const buildTaskExecutionSubmission = (body = {}) => ({
  summary: normalizeText(body.summary) || '本次任务已完成',
  note: normalizeText(body.note),
  answer: normalizeText(body.answer),
  blocker: normalizeText(body.blocker),
  confidenceLevel: normalizeText(body.confidenceLevel) || '中',
  submittedAt: '2026-05-03T17:00:00.000Z'
})

const baseState = {
  reportListData: clone(reportListData),
  reportDetailData: clone(reportDetailData),
  reportFilterOptions: {
    academicYears: ['2025-2026', '2024-2025'],
    subjects: ['全部', '语文', '数学', '英语', '物理', '化学']
  },
  questionAnalysisData: {
    1: {
      reportId: 1,
      examName: '高三上学期第二次月考',
      subject: '数学',
      questions: [
        {
          id: 1,
          no: 1,
          type: '选择题',
          title: '函数定义域判断',
          knowledgePoint: '函数定义域',
          accuracy: 92,
          status: '已完成',
          analysis: '该题主要考查基础定义域判断，关键是识别根号与分母限制。',
          originalQuestion: {
            stem: '已知函数 f(x)=√(x-1)/(x+2)，求其定义域。',
            answer: 'x ≥ 1 且 x ≠ -2，因此定义域为 [1, +∞)。',
            reviewHint: '先判断根号内部非负，再判断分母不为 0。'
          },
          addedToReview: false
        },
        {
          id: 2,
          no: 12,
          type: '填空题',
          title: '导数与极值综合',
          knowledgePoint: '导数综合',
          accuracy: 58,
          status: '需复盘',
          analysis: '失分集中在分类讨论不完整，建议回看极值点与单调区间关系。',
          originalQuestion: {
            stem: '已知函数 f(x)=x³-3ax²+3x，讨论其极值点个数。',
            answer: '先求导 f\'(x)=3x²-6ax+3，再由判别式与导函数零点讨论。',
            reviewHint: '把导函数看成一元二次函数，再做参数分类。'
          },
          addedToReview: false
        },
        {
          id: 3,
          no: 18,
          type: '解答题',
          title: '数列与不等式证明',
          knowledgePoint: '数列综合',
          accuracy: 67,
          status: '待练习',
          analysis: '步骤分较多，建议先拆分证明结构，再补典型题训练。',
          originalQuestion: {
            stem: '设数列 {an} 满足递推关系，证明其前 n 项和满足给定不等式。',
            answer: '先求通项，再用裂项或放缩证明目标不等式。',
            reviewHint: '优先拆出“通项 + 求和 + 不等式处理”三步。'
          },
          addedToReview: false
        }
      ]
    }
  },
  errorBookFilterOptions: {
    subjects: ['全部', '语文', '数学', '英语', '物理', '化学'],
    sources: ['全部', '考试', '作业', '练习']
  },
  errorQuestionListData: [
    {
      id: 1,
      questionId: 2,
      reportId: 1,
      subject: '数学',
      sourceType: '考试',
      sourceName: '高三上学期第二次月考',
      questionTitle: '导数综合应用题',
      knowledgePoint: '导数与函数单调性',
      wrongTime: '2026-03-18',
      masteryStatus: '需复盘',
      suggestion: '建议先回看极值判断，再做同类压轴题训练。',
      retryHistory: [],
      latestRetrySubmission: null
    }
  ],
  taskFilterOptions: {
    categories: ['全部', '作业', '练习', '试卷'],
    statuses: ['全部', '待完成', '已提交', '已完成']
  },
  taskListData: [
    {
      id: 1,
      title: '三角函数课后作业',
      category: '作业',
      subject: '数学',
      publishTime: '2026-03-19 16:00',
      status: '待完成',
      summary: '聚焦诱导公式与图像变换，建议先完成基础题再做提升题。',
      detail: {
        goal: '巩固三角函数图像、诱导公式与基础恒等变换。',
        teacherTip: '先完成基础题，再做提高题。',
        nextAction: '开始作答'
      },
      executionHistory: [],
      latestExecutionSubmission: null
    },
    {
      id: 2,
      title: '英语阅读理解专项练习',
      category: '练习',
      subject: '英语',
      publishTime: '2026-03-17 19:30',
      status: '已提交',
      summary: '已提交等待批改，可在结果返回后进入报告或错题复盘。',
      detail: {
        goal: '提升主旨题、细节题和推断题处理能力。',
        teacherTip: '关注段落主题句和选项干扰项。',
        nextAction: '等待结果'
      }
    },
    {
      id: 3,
      title: '高三物理周测卷',
      category: '试卷',
      subject: '物理',
      publishTime: '2026-03-14 10:00',
      status: '已完成',
      summary: '测验已完成，可继续查看成绩结果并进入错题本复盘。',
      detail: {
        goal: '完成一轮力学与电学周测，定位薄弱模块。',
        teacherTip: '做完后先看报告，再重点复盘错题。',
        nextAction: '查看结果'
      }
    }
  ],
  studentProfile: clone(studentProfile),
  helpArticles: clone(helpArticles),
  feedbackSubmissions: []
}

const success = (data, message = '操作成功') => ({
  ok: true,
  status: 200,
  json: async () => ({ code: 200, message, data })
})

const failure = (status, message) => ({
  ok: false,
  status,
  json: async () => ({ code: status, message })
})

const listErrors = (state, filters) => {
  let filtered = [...state.errorQuestionListData]

  if (filters.reportId) {
    filtered = filtered.filter(item => String(item.reportId) === String(filters.reportId))
  }

  if (filters.subject && filters.subject !== '全部') {
    filtered = filtered.filter(item => item.subject === filters.subject)
  }

  if (filters.sourceType && filters.sourceType !== '全部') {
    filtered = filtered.filter(item => item.sourceType === filters.sourceType)
  }

  return { list: filtered, total: filtered.length }
}

const listTasks = (state, filters) => {
  let filtered = [...state.taskListData]

  if (filters.category && filters.category !== '全部') {
    filtered = filtered.filter(item => item.category === filters.category)
  }

  if (filters.status && filters.status !== '全部') {
    filtered = filtered.filter(item => item.status === filters.status)
  }

  return { list: filtered, total: filtered.length }
}

const getTask = (state, taskId) => state.taskListData.find(item => String(item.id) === String(taskId)) || null
const getErrorQuestion = (state, errorId) => state.errorQuestionListData.find(item => String(item.id) === String(errorId)) || null
const getQuestion = (state, reportId, questionId) => state.questionAnalysisData[reportId]?.questions.find(item => String(item.id) === String(questionId)) || null

const listReports = (state, filters) => {
  let filtered = [...state.reportListData]

  if (filters.subject && filters.subject !== '全部') {
    filtered = filtered.filter(item => item.subject === filters.subject)
  }

  return { list: filtered, total: filtered.length }
}

const getHomeSummary = (state) => {
  const latestReport = [...state.reportListData]
    .filter(item => item.status === '已出报告')
    .sort((left, right) => new Date(right.examTime).getTime() - new Date(left.examTime).getTime())[0] || null

  const taskItems = state.taskListData.filter(item => item.status !== '已完成').slice(0, 2)
  const pendingErrors = state.errorQuestionListData.filter(item => item.masteryStatus !== '已完成')
  const latestQuestion = [...pendingErrors]
    .sort((left, right) => new Date(right.wrongTime).getTime() - new Date(left.wrongTime).getTime())[0] || null

  return {
    latestReport,
    taskSummary: {
      total: state.taskListData.filter(item => item.status !== '已完成').length,
      items: clone(taskItems)
    },
    errorBookSummary: {
      pendingCount: pendingErrors.length,
      weakSubject: latestQuestion?.subject || '暂无',
      latestQuestion: latestQuestion ? clone(latestQuestion) : null
    }
  }
}

const normalizeProfilePayload = (payload = {}) => {
  const nextPayload = { ...payload }

  if (Array.isArray(nextPayload.subjectFocus)) {
    nextPayload.subjectFocus = nextPayload.subjectFocus.join(' / ')
  }

  if (Array.isArray(nextPayload.strengthTypes)) {
    nextPayload.strengthTypes = nextPayload.strengthTypes.join('、')
  }

  return nextPayload
}

export function installMockStudentApi() {
  const state = clone(baseState)
  let nextErrorId = state.errorQuestionListData.reduce((max, item) => Math.max(max, item.id), 0) + 1

  const readHeader = (headers, name) => {
    if (!headers) {
      return undefined
    }

    if (typeof headers.get === 'function') {
      return headers.get(name) || headers.get(name.toLowerCase()) || undefined
    }

    if (Array.isArray(headers)) {
      const matched = headers.find(([key]) => String(key).toLowerCase() === name.toLowerCase())
      return matched?.[1]
    }

    return headers[name] || headers[name.toLowerCase()]
  }

  const mockFetch = vi.fn(async (input, init = {}) => {
    const url = typeof input === 'string' ? input : input.url
    const method = (init.method || 'GET').toUpperCase()
    const parsedUrl = new URL(url, 'http://localhost')
    const path = parsedUrl.pathname
    const params = Object.fromEntries(parsedUrl.searchParams.entries())
    const authHeader = readHeader(init.headers, 'Authorization')

    if (path === '/api/auth/login' && method === 'POST') {
      return success({ token: 'student-token', user: { id: 4, role: 'student', username: 'student001' } }, '登录成功')
    }

    if (path.startsWith('/api/student') && authHeader !== 'Bearer student-token') {
      return failure(401, '未登录或登录已过期')
    }

    if (path === '/api/student/error-book/filters' && method === 'GET') {
      return success(clone(state.errorBookFilterOptions))
    }

    if (path === '/api/student/home/summary' && method === 'GET') {
      return success(getHomeSummary(state))
    }

    if (path === '/api/student/reports/filters' && method === 'GET') {
      return success(clone(state.reportFilterOptions))
    }

    if (path === '/api/student/reports' && method === 'GET') {
      return success(listReports(state, params))
    }

    const reportDetailMatch = path.match(/^\/api\/student\/reports\/(\d+)$/)
    if (reportDetailMatch && method === 'GET') {
      const report = state.reportDetailData[reportDetailMatch[1]]
      return report ? success(clone(report)) : failure(404, '成绩报告不存在')
    }

    if (path === '/api/student/error-book' && method === 'GET') {
      return success(listErrors(state, params))
    }

    const errorDetailMatch = path.match(/^\/api\/student\/error-book\/(\d+)$/)
    if (errorDetailMatch && method === 'GET') {
      const question = getErrorQuestion(state, errorDetailMatch[1])
      return question ? success(clone(question)) : failure(404, '错题不存在')
    }

    const errorRetryMatch = path.match(/^\/api\/student\/error-book\/(\d+)\/retry$/)
    if (errorRetryMatch && method === 'POST') {
      const question = getErrorQuestion(state, errorRetryMatch[1])
      if (!question) {
        return failure(404, '未找到对应错题')
      }

      question.masteryStatus = '待练习'
      return success({ success: true, message: '已进入再练流程，请继续完成针对训练。' }, '已进入再练流程，请继续完成针对训练。')
    }

    const retryTrainingMatch = path.match(/^\/api\/student\/error-book\/(\d+)\/retry-training$/)
    if (retryTrainingMatch && method === 'GET') {
      const item = getErrorQuestion(state, retryTrainingMatch[1])
      if (!item) {
        return failure(404, '训练题目不存在')
      }

      return success({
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
        lastTrainingSummary: item.latestRetrySubmission?.summary || null,
        lastTrainingNote: item.latestRetrySubmission?.note || null,
        lastMasteryLevel: item.latestRetrySubmission?.masteryLevel || null,
        lastMistakeTags: item.latestRetrySubmission?.mistakeTags || [],
        latestAnswer: item.latestRetrySubmission?.answer || '',
        history: clone(item.retryHistory || [])
      })
    }

    const retryTrainingSubmitMatch = path.match(/^\/api\/student\/error-book\/(\d+)\/retry-training\/submit$/)
    if (retryTrainingSubmitMatch && method === 'POST') {
      const item = getErrorQuestion(state, retryTrainingSubmitMatch[1])
      if (!item) {
        return failure(404, '未找到对应训练题目')
      }

      const body = init.body ? JSON.parse(init.body) : {}
      const validationMessage = validateRetrySubmission(body)
      if (validationMessage) {
        return failure(400, validationMessage)
      }

      const submission = buildRetrySubmission(body)
      item.retryHistory = [...(item.retryHistory || []), submission]
      item.latestRetrySubmission = submission
      item.masteryStatus = submission.summary === '仍需继续练习' ? '待练习' : '已完成'
      item.suggestion = `自评掌握度：${submission.masteryLevel}；易错点：${submission.mistakeTags.join('、') || '未勾选'}；训练记录：${submission.note || '未填写'}`
      const message = `已提交本轮训练结果：${submission.summary}。`
      return success({ success: true, message, status: item.masteryStatus, latestRetrySubmission: clone(submission) }, message)
    }

    const analysisMatch = path.match(/^\/api\/student\/reports\/(\d+)\/questions\/analysis$/)
    if (analysisMatch && method === 'GET') {
      const analysis = state.questionAnalysisData[analysisMatch[1]]
      return analysis ? success(clone(analysis)) : failure(404, '试题解析不存在')
    }

    const originalQuestionMatch = path.match(/^\/api\/student\/reports\/(\d+)\/questions\/(\d+)$/)
    if (originalQuestionMatch && method === 'GET') {
      const question = getQuestion(state, originalQuestionMatch[1], originalQuestionMatch[2])
      return question?.originalQuestion ? success(clone(question.originalQuestion)) : failure(404, '原题内容不存在')
    }

    const addReviewMatch = path.match(/^\/api\/student\/reports\/(\d+)\/questions\/(\d+)\/review$/)
    if (addReviewMatch && method === 'POST') {
      const reportId = addReviewMatch[1]
      const questionId = addReviewMatch[2]
      const report = state.questionAnalysisData[reportId]
      const question = getQuestion(state, reportId, questionId)

      if (!report || !question) {
        return failure(404, '未找到对应题目')
      }

      question.addedToReview = true
      if (question.status === '待练习' || question.status === '已完成') {
        question.status = '需复盘'
      }

      const existingError = state.errorQuestionListData.find(item => String(item.reportId) === String(reportId) && item.questionTitle === question.title)
      if (existingError) {
        existingError.masteryStatus = '需复盘'
        existingError.suggestion = question.analysis
        existingError.knowledgePoint = question.knowledgePoint
        existingError.subject = report.subject
        existingError.sourceName = report.examName
        existingError.sourceType = '考试'
        existingError.questionId = question.id
      } else {
        state.errorQuestionListData.unshift({
          id: nextErrorId++,
          questionId: question.id,
          reportId: Number(reportId),
          subject: report.subject,
          sourceType: '考试',
          sourceName: report.examName,
          questionTitle: question.title,
          knowledgePoint: question.knowledgePoint,
          wrongTime: new Date().toISOString().slice(0, 10),
          masteryStatus: '需复盘',
          suggestion: question.analysis
        })
      }

      return success({ success: true, message: '已加入复盘清单' }, '已加入复盘清单')
    }

    if (path === '/api/student/profile' && method === 'GET') {
      return success(clone(state.studentProfile))
    }

    if (path === '/api/student/profile' && method === 'PATCH') {
      const body = normalizeProfilePayload(init.body ? JSON.parse(init.body) : {})
      state.studentProfile = {
        ...state.studentProfile,
        ...body
      }
      return success(clone(state.studentProfile), '保存成功！')
    }

    if (path === '/api/student/help/articles' && method === 'GET') {
      return success(clone(state.helpArticles))
    }

    if (path === '/api/student/feedback' && method === 'POST') {
      const body = init.body ? JSON.parse(init.body) : {}
      state.feedbackSubmissions.push(body)
      return success({ success: true, message: '反馈已提交成功！' }, '反馈已提交成功！')
    }

    if (path === '/api/student/tasks/filters' && method === 'GET') {
      return success(clone(state.taskFilterOptions))
    }

    if (path === '/api/student/tasks' && method === 'GET') {
      return success(listTasks(state, params))
    }

    const taskDetailMatch = path.match(/^\/api\/student\/tasks\/(\d+)$/)
    if (taskDetailMatch && method === 'GET') {
      const task = getTask(state, taskDetailMatch[1])
      return task ? success(clone(task)) : failure(404, '任务不存在')
    }

    const taskContinueMatch = path.match(/^\/api\/student\/tasks\/(\d+)\/continue$/)
    if (taskContinueMatch && method === 'POST') {
      const task = getTask(state, taskContinueMatch[1])
      if (!task) {
        return failure(404, '未找到对应任务')
      }

      const message = `已进入“${task.title}”的处理流程。`
      return success({ success: true, message }, message)
    }

    const taskExecutionMatch = path.match(/^\/api\/student\/tasks\/(\d+)\/execution$/)
    if (taskExecutionMatch && method === 'GET') {
      const task = getTask(state, taskExecutionMatch[1])
      if (!task) {
        return failure(404, '任务执行详情不存在')
      }

      return success({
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
        lastExecutionSummary: task.latestExecutionSubmission?.summary || null,
        lastExecutionNote: task.latestExecutionSubmission?.note || null,
        lastConfidenceLevel: task.latestExecutionSubmission?.confidenceLevel || null,
        lastBlocker: task.latestExecutionSubmission?.blocker || '',
        latestAnswer: task.latestExecutionSubmission?.answer || '',
        history: clone(task.executionHistory || [])
      })
    }

    const taskExecutionSubmitMatch = path.match(/^\/api\/student\/tasks\/(\d+)\/execution\/submit$/)
    if (taskExecutionSubmitMatch && method === 'POST') {
      const task = getTask(state, taskExecutionSubmitMatch[1])
      if (!task) {
        return failure(404, '未找到对应任务')
      }

      const body = init.body ? JSON.parse(init.body) : {}
      const validationMessage = validateTaskExecutionSubmission(body)
      if (validationMessage) {
        return failure(400, validationMessage)
      }

      const submission = buildTaskExecutionSubmission(body)
      task.executionHistory = [...(task.executionHistory || []), submission]
      task.latestExecutionSubmission = submission
      task.status = submission.summary === '仍需继续处理' ? '待完成' : '已完成'
      task.summary = submission.summary === '仍需继续处理'
        ? `任务仍在推进中：${submission.blocker || '请继续补充处理记录。'}`
        : `最近一次提交：${submission.note}`
      const message = `已提交任务执行结果：${submission.summary}。`
      return success({ success: true, message, status: task.status, latestExecutionSubmission: clone(submission) }, message)
    }

    throw new Error(`Unhandled mock request: ${method} ${path}`)
  })

  vi.stubGlobal('fetch', mockFetch)

  return {
    fetchMock: mockFetch,
    state
  }
}
