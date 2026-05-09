const reportFilterOptions = {
  academicYears: ['2025-2026', '2024-2025'],
  subjects: ['全部', '语文', '数学', '英语', '物理', '化学'],
}

const reportListData = [
  {
    id: 1,
    examName: '高三上学期第二次月考',
    subject: '数学',
    examTime: '2026-03-18 09:00',
    score: 122,
    scoreRate: '班级前 15%',
    status: '已出报告',
    summary: '函数与数列表现稳定，导数综合题仍有提升空间。',
  },
  {
    id: 2,
    examName: '高三上学期英语周测',
    subject: '英语',
    examTime: '2026-03-12 14:30',
    score: 108,
    scoreRate: '班级前 30%',
    status: '已出报告',
    summary: '阅读理解提升明显，写作表达失分较多。',
  },
  {
    id: 3,
    examName: '高三物理专题测验',
    subject: '物理',
    examTime: '2026-03-05 10:00',
    score: 76,
    scoreRate: '班级前 45%',
    status: '待发布',
    summary: '报告待发布，后续将补充原始分与题目解析入口。',
  },
]

const reportDetailData = {
  1: {
    id: 1,
    examName: '高三上学期第二次月考',
    subject: '数学',
    examTime: '2026-03-18 09:00',
    score: 122,
    scoreRate: '班级前 15%',
    status: '已出报告',
    summary: '函数与数列表现稳定，导数综合题仍有提升空间。',
    originalScore: { total: 150, objective: 68, subjective: 54 },
    analysisHighlights: [
      '选择题整体正确率较高，基础知识掌握稳定。',
      '导数综合压轴题步骤得分偏少，建议回看函数单调性与极值综合。',
      '数列与解析几何模块表现稳定，可继续维持训练节奏。',
    ],
    weakPoints: ['导数综合', '分类讨论'],
    nextActions: ['查看试题解析', '进入错题本复盘本次考试错题'],
  },
  2: {
    id: 2,
    examName: '高三上学期英语周测',
    subject: '英语',
    examTime: '2026-03-12 14:30',
    score: 108,
    scoreRate: '班级前 30%',
    status: '已出报告',
    summary: '阅读理解提升明显，写作表达失分较多。',
    originalScore: { total: 150, objective: 72, subjective: 36 },
    analysisHighlights: [
      '阅读理解稳定提升，长难句处理能力增强。',
      '完形填空失分主要集中在上下文逻辑衔接。',
      '书面表达内容完整，但句式变化与高级表达不足。',
    ],
    weakPoints: ['书面表达', '逻辑衔接'],
    nextActions: ['查看试题解析', '进入错题本复盘英语错题'],
  },
  3: {
    id: 3,
    examName: '高三物理专题测验',
    subject: '物理',
    examTime: '2026-03-05 10:00',
    score: 76,
    scoreRate: '班级前 45%',
    status: '待发布',
    summary: '报告待发布，后续将补充原始分与题目解析入口。',
    originalScore: { total: 100, objective: 0, subjective: 0 },
    analysisHighlights: ['当前报告尚未发布，暂时无法查看详细分析。'],
    weakPoints: ['待发布'],
    nextActions: ['等待报告发布'],
  },
}

const questionAnalysisData = {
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
          reviewHint: '先判断根号内部非负，再判断分母不为 0。',
        },
        addedToReview: false,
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
          reviewHint: '把导函数看成一元二次函数，再做参数分类。',
        },
        addedToReview: false,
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
          reviewHint: '优先拆出“通项 + 求和 + 不等式处理”三步。',
        },
        addedToReview: false,
      },
    ],
  },
  2: {
    reportId: 2,
    examName: '高三上学期英语周测',
    subject: '英语',
    questions: [
      {
        id: 1,
        no: 5,
        type: '阅读理解',
        title: '主旨理解题',
        knowledgePoint: '阅读理解',
        accuracy: 86,
        status: '已完成',
        analysis: '整体阅读判断正确，注意选项干扰项的绝对化表达。',
        originalQuestion: {
          stem: 'What is the main idea of the passage?',
          answer: 'The passage mainly discusses how habits shape long-term learning efficiency.',
          reviewHint: '先抓每段主题句，再总结全文主线。',
        },
        addedToReview: false,
      },
      {
        id: 2,
        no: 19,
        type: '书面表达',
        title: '应用文写作',
        knowledgePoint: '书面表达',
        accuracy: 61,
        status: '需复盘',
        analysis: '表达基本完整，但句式单一，建议整理常用连接词与高级句型。',
        originalQuestion: {
          stem: 'Write an email to invite your foreign teacher to attend the school art festival.',
          answer: '内容应包含邀请目的、时间地点与活动亮点，并注意礼貌结尾。',
          reviewHint: '先搭建邀请信模板，再补充具体活动信息。',
        },
        addedToReview: false,
      },
    ],
  },
  3: { reportId: 3, examName: '高三物理专题测验', subject: '物理', questions: [] },
}

const errorBookFilterOptions = {
  subjects: ['全部', '语文', '数学', '英语', '物理', '化学'],
  sources: ['全部', '考试', '作业', '练习'],
}

const errorQuestionListData = [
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
  },
  {
    id: 2,
    questionId: 2,
    reportId: 2,
    subject: '英语',
    sourceType: '作业',
    sourceName: '英语写作训练 03',
    questionTitle: '应用文写作表达',
    knowledgePoint: '书面表达',
    wrongTime: '2026-03-14',
    masteryStatus: '需复盘',
    suggestion: '重点复盘连接词和句式多样性，建议先做范文对照。',
  },
  {
    id: 3,
    questionId: null,
    reportId: 3,
    subject: '物理',
    sourceType: '练习',
    sourceName: '力学专题练习',
    questionTitle: '受力分析与牛顿第二定律',
    knowledgePoint: '力学综合',
    wrongTime: '2026-03-10',
    masteryStatus: '已完成',
    suggestion: '已完成一次复盘，可以继续做同类题巩固。',
  },
]

const taskFilterOptions = {
  categories: ['全部', '作业', '练习', '试卷'],
  statuses: ['全部', '待完成', '已提交', '已完成'],
}

const taskListData = [
  {
    id: 1,
    title: '三角函数课后作业',
    category: '作业',
    subject: '数学',
    publishTime: '2026-03-19 16:00',
    status: '待完成',
    summary: '聚焦诱导公式与图像变换，建议先完成基础题再做提升题。',
    detail: { goal: '巩固三角函数图像、诱导公式与基础恒等变换。', teacherTip: '先完成基础题，再做提高题。', nextAction: '开始作答' },
  },
  {
    id: 2,
    title: '英语阅读理解专项练习',
    category: '练习',
    subject: '英语',
    publishTime: '2026-03-17 19:30',
    status: '已提交',
    summary: '已提交等待批改，可在结果返回后进入报告或错题复盘。',
    detail: { goal: '提升主旨题、细节题和推断题处理能力。', teacherTip: '关注段落主题句和选项干扰项。', nextAction: '等待结果' },
  },
  {
    id: 3,
    title: '高三物理周测卷',
    category: '试卷',
    subject: '物理',
    publishTime: '2026-03-14 10:00',
    status: '已完成',
    summary: '测验已完成，可继续查看成绩结果并进入错题本复盘。',
    detail: { goal: '完成一轮力学与电学周测，定位薄弱模块。', teacherTip: '做完后先看报告，再重点复盘错题。', nextAction: '查看结果' },
  },
]

const studentProfile = {
  name: '李同学', school: '市第一中学', grade: '高三', className: '高三(1)班', studentId: '2026032101', phone: '138****5678',
  email: 'student@example.com', accountStatus: '正常', registerTime: '2025-09-01', subjectFocus: '数学 / 英语', targetSubject: '数学',
  weeklyHours: 10, reviewCycle: '3', strengthTypes: '选择题、填空题', examCount: 24, reviewCount: 15, taskComplete: 18,
  notifyHomework: true, notifyReport: true, notifyReview: false, notifySystem: true, helpEmail: 'support@smart-teaching.local', helpTime: '工作日 09:00 - 18:00',
}

const helpArticles = [
  { id: 1, title: '如何查看最近一次成绩报告？', content: '进入"成绩报告"页面后，点击对应考试卡片中的"查看报告"，即可进入报告详情。你也可以在首页直接看到最近一次报告的摘要信息。' },
  { id: 2, title: '如何从试题解析加入复盘？', content: '在"试题解析"页面中点击"加入复盘"，该题会同步进入错题本并标记为需复盘状态。加入后你可以在错题本中查看并进行针对性训练。' },
  { id: 3, title: '为什么错题本里没有显示我的题目？', content: '请先确认是否从报告详情或试题解析进入，并检查当前筛选条件是否限制了显示范围。你可以尝试清除筛选条件查看全部错题。' },
  { id: 4, title: '如何设置学习目标和提醒？', content: '在个人中心的"学习偏好"中，你可以设置周目标学时、错题复习周期等。通知偏好中可以开启或关闭各类提醒功能。' },
  { id: 5, title: '任务执行后如何查看结果？', content: '完成学习任务后，系统会自动更新任务状态。你可以在任务中心查看已完成的任务记录，或在首页的任务摘要中快速访问。' },
]

const feedbackRecords = []
let nextErrorId = errorQuestionListData.reduce((max, item) => Math.max(max, item.id), 0) + 1

const listReports = (filters = {}) => {
  let filtered = [...reportListData]
  if (filters.subject && filters.subject !== '全部') filtered = filtered.filter(item => item.subject === filters.subject)
  return { list: filtered, total: filtered.length }
}

const getReportDetail = reportId => reportDetailData[reportId] || null
const getQuestionAnalysis = reportId => questionAnalysisData[reportId] || null
const getQuestion = (reportId, questionId) => questionAnalysisData[reportId]?.questions.find(item => String(item.id) === String(questionId)) || null
const getOriginalQuestion = (reportId, questionId) => getQuestion(reportId, questionId)?.originalQuestion || null

const addQuestionToReview = (reportId, questionId) => {
  const report = questionAnalysisData[reportId]
  const question = getQuestion(reportId, questionId)
  if (!report || !question) return null

  question.addedToReview = true
  if (question.status === '待练习' || question.status === '已完成') question.status = '需复盘'

  const existingError = errorQuestionListData.find(item => String(item.reportId) === String(reportId) && item.questionTitle === question.title)
  if (existingError) {
    existingError.masteryStatus = '需复盘'
    existingError.suggestion = question.analysis
    existingError.knowledgePoint = question.knowledgePoint
    existingError.subject = report.subject
    existingError.sourceName = report.examName
    existingError.sourceType = '考试'
    existingError.questionId = question.id
  } else {
    errorQuestionListData.unshift({
      id: nextErrorId++, questionId: question.id, reportId: Number(reportId), subject: report.subject, sourceType: '考试', sourceName: report.examName,
      questionTitle: question.title, knowledgePoint: question.knowledgePoint, wrongTime: new Date().toISOString().slice(0, 10), masteryStatus: '需复盘', suggestion: question.analysis,
    })
  }

  return { success: true, message: '已加入复盘清单' }
}

const listErrors = (filters = {}) => {
  let filtered = [...errorQuestionListData]
  if (filters.reportId) filtered = filtered.filter(item => String(item.reportId) === String(filters.reportId))
  if (filters.subject && filters.subject !== '全部') filtered = filtered.filter(item => item.subject === filters.subject)
  if (filters.sourceType && filters.sourceType !== '全部') filtered = filtered.filter(item => item.sourceType === filters.sourceType)
  return { list: filtered, total: filtered.length }
}

const getErrorQuestion = errorId => errorQuestionListData.find(item => String(item.id) === String(errorId)) || null

const retryErrorQuestion = errorId => {
  const item = getErrorQuestion(errorId)
  if (!item) return null
  item.masteryStatus = '待练习'
  return { success: true, message: '已进入再练流程，请继续完成针对训练。' }
}

const getRetryTrainingDetail = errorId => {
  const item = getErrorQuestion(errorId)
  if (!item) return null

  return {
    id: item.id, questionId: item.questionId ?? null, reportId: item.reportId, questionTitle: item.questionTitle, subject: item.subject, sourceName: item.sourceName,
    knowledgePoint: item.knowledgePoint, focus: item.suggestion,
    questionStem: `${item.questionTitle}：请结合“${item.knowledgePoint}”重新完成本题，并说明你的关键解题步骤。`,
    mistakeTags: ['审题不清', '公式使用错误', '步骤不完整', '计算失误'],
    steps: ['先回顾本题对应知识点与解题框架。', '对照解析重新理解关键失分点。', '完成一轮针对性再练，并记录新的疑问。'],
    completionHint: '完成后可返回错题本继续复盘其他题目。',
  }
}

const submitRetryTraining = (errorId, payload = {}) => {
  const item = getErrorQuestion(errorId)
  if (!item) return null
  item.masteryStatus = '已完成'
  item.suggestion = `自评掌握度：${payload.masteryLevel || '未填写'}；易错点：${payload.mistakeTags?.join('、') || '未勾选'}；训练记录：${payload.note || '未填写'}`
  return { success: true, message: `已提交本轮训练结果：${payload.summary || '已完成针对训练'}。` }
}

const listTasks = (filters = {}) => {
  let filtered = [...taskListData]
  if (filters.category && filters.category !== '全部') filtered = filtered.filter(item => item.category === filters.category)
  if (filters.status && filters.status !== '全部') filtered = filtered.filter(item => item.status === filters.status)
  return { list: filtered, total: filtered.length }
}

const getTask = taskId => taskListData.find(item => String(item.id) === String(taskId)) || null

const continueTask = taskId => {
  const task = getTask(taskId)
  if (!task) return null
  return { success: true, message: `已进入“${task.title}”的处理流程。` }
}

const getTaskExecutionDetail = taskId => {
  const task = getTask(taskId)
  if (!task) return null
  return {
    id: task.id, title: task.title, subject: task.subject, category: task.category, publishTime: task.publishTime,
    goal: task.detail?.goal || '完成本次任务并记录关键收获。',
    teacherTip: task.detail?.teacherTip || '按步骤完成当前任务。',
    nextAction: task.detail?.nextAction || '继续处理',
    steps: ['先阅读任务目标与教师提示。', '按当前任务要求完成作答或训练。', '完成后记录结果并进入后续复盘或报告查看。'],
  }
}

const submitTaskExecution = (taskId, payload = {}) => {
  const task = getTask(taskId)
  if (!task) return null
  task.status = '已完成'
  return { success: true, message: `已提交任务执行结果：${payload.summary || '本次任务已完成'}。` }
}

const getHomeSummary = () => {
  const latestReport = reportListData[0] || null
  const activeTasks = taskListData.filter(item => item.status !== '已完成')
  const pendingReviewQuestions = errorQuestionListData.filter(item => item.masteryStatus === '需复盘')
  const weakSubjectMap = pendingReviewQuestions.reduce((acc, item) => {
    acc[item.subject] = (acc[item.subject] || 0) + 1
    return acc
  }, {})
  const weakSubject = Object.entries(weakSubjectMap).sort((a, b) => b[1] - a[1])[0]?.[0] || '暂无'

  return {
    latestReport,
    taskSummary: { total: activeTasks.length, items: activeTasks.slice(0, 2) },
    errorBookSummary: { pendingCount: pendingReviewQuestions.length, weakSubject, latestQuestion: pendingReviewQuestions[0] || errorQuestionListData[0] || null },
  }
}

const getStudentProfile = () => studentProfile

const updateStudentProfile = data => {
  const updatableFields = ['notifyHomework', 'notifyReport', 'notifyReview', 'notifySystem', 'targetSubject', 'strengthTypes', 'weeklyHours', 'reviewCycle']
  updatableFields.forEach(field => {
    if (data[field] !== undefined) studentProfile[field] = data[field]
  })
  return studentProfile
}

const listHelpArticles = () => helpArticles

const createFeedback = payload => {
  if (!payload?.content?.trim()) return { valid: false, message: '请填写反馈内容后再提交。' }
  feedbackRecords.unshift({ id: feedbackRecords.length + 1, type: payload.type || '其他', content: payload.content.trim(), contact: payload.contact || '', createdAt: new Date().toISOString() })
  return { valid: true, message: '反馈已提交成功！我们会尽快处理。' }
}

export {
  createFeedback,
  addQuestionToReview,
  continueTask,
  errorBookFilterOptions,
  getErrorQuestion,
  getHomeSummary,
  getOriginalQuestion,
  getQuestionAnalysis,
  getReportDetail,
  getRetryTrainingDetail,
  getStudentProfile,
  getTask,
  getTaskExecutionDetail,
  listErrors,
  listHelpArticles,
  listReports,
  listTasks,
  reportFilterOptions,
  retryErrorQuestion,
  submitRetryTraining,
  submitTaskExecution,
  taskFilterOptions,
  updateStudentProfile,
}
