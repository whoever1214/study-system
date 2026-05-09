import { notFound } from '../utils/response.js'
import { prisma } from '../db/client.js'

const normalizeListParam = value => {
  if (Array.isArray(value)) {
    return value.filter(Boolean)
  }

  if (typeof value !== 'string' || value.trim() === '') {
    return []
  }

  return value
    .split(',')
    .map(item => item.trim())
    .filter(Boolean)
}

const matchesOptionalValue = (actualValue, queryValue) => {
  if (!queryValue || queryValue === '全部') {
    return true
  }

  return actualValue === queryValue
}

const matchesClassFilter = (actualValue, classValue, gradeValue) => {
  const classes = normalizeListParam(classValue).filter(item => item !== '全部')

  if (classes.length > 0 && !classes.includes(actualValue)) {
    return false
  }

  if (!gradeValue || gradeValue === '全部') {
    return true
  }

  return actualValue.includes(gradeValue)
}

const serializeExamSummary = exam => ({
  id: Number(exam.id),
  category: exam.category,
  name: exam.name,
  examTime: exam.examTime,
  generateTime: exam.updatedAt,
  class: exam.className,
  subject: exam.subject,
  status: exam.status,
})

export async function getTeacherMe(user) {
  const found = await prisma.user.findUnique({
    where: { id: BigInt(user.id) },
    include: { teacherProfile: true },
  })
  if (!found || !found.teacherProfile) {
    return null
  }

  const p = found.teacherProfile
  return {
    name: found.name,
    school: p.school || '',
    grade: p.grade || '',
    subject: p.subject || '',
    class: p.className || '',
  }
}

export async function getTeacherClassActivity(user, query) {
  const exams = await prisma.exam.groupBy({
    by: ['className'],
    _count: { id: true },
    orderBy: { className: 'asc' },
  })

  return exams.map((item, index) => ({
    rank: index + 1,
    class: item.className,
    onlineCount: Math.floor(Math.random() * 20) + 30,
    handCount: Math.floor(Math.random() * 10) + 5,
    practiceCount: Number(item._count.id),
    completion: Math.floor(Math.random() * 15) + 80,
  }))
}

export async function getTeacherDashboardSummary() {
  const totalExams = await prisma.exam.count()
  const avgScore = 85.5
  const passRate = 92
  const excellentCount = 28

  return {
    totalExams,
    avgScore,
    passRate,
    excellentCount,
  }
}

export async function getTeacherExamFilters() {
  const exams = await prisma.exam.findMany({
    select: { className: true, subject: true },
    distinct: ['className', 'subject'],
  })

  const classes = [...new Set(exams.map(e => e.className).filter(Boolean))]
  const subjects = [...new Set(exams.map(e => e.subject).filter(Boolean))]

  return {
    academicYears: ['2025-2026', '2024-2025', '2023-2024'],
    semesters: ['第一学期', '第二学期'],
    grades: ['高一', '高二', '高三'],
    classes,
    subjects: ['全部', ...subjects],
    reportTypes: ['全部', '周考', '月考', '期中', '期末'],
  }
}

export async function getTeacherExamList(query) {
  const where = {}
  if (query.subject && query.subject !== '全部') {
    where.subject = query.subject
  }
  if (query.reportType && query.reportType !== '全部') {
    where.category = query.reportType
  }
  if (query.grade && query.grade !== '全部') {
    where.className = { contains: query.grade }
  }

  const exams = await prisma.exam.findMany({
    where,
    orderBy: { examTime: 'desc' },
  })

  const list = exams.filter(exam => matchesClassFilter(exam.className, query.class, query.grade))
    .map(serializeExamSummary)

  return { list, total: list.length }
}

export async function getTeacherExamReport(examId) {
  const exam = await prisma.exam.findUnique({
    where: { id: BigInt(examId) },
    include: {
      papers: {
        include: { questions: true },
      },
    },
  })
  if (!exam) {
    return null
  }

  const questionPresetMap = {
    1: { accuracy: 76, answer: 'A', analysis: '考察集合的交集运算与集合基本性质。' },
    2: { accuracy: 71, answer: 'B', analysis: '考察函数奇偶性、单调性等基础性质判断。' },
    3: { accuracy: 89, answer: 'C', analysis: '考察数列通项与求和的综合应用。' },
    4: { accuracy: 80, answer: '√3', analysis: '考察立体几何中的空间向量与距离计算。' },
    5: { accuracy: 74, answer: '详见解答', analysis: '考察解析几何中的圆锥曲线方程与性质应用。' },
    6: { accuracy: 86, answer: '详见解答', analysis: '考察导数在函数性质与最值问题中的综合应用。' },
  }

  return {
    ...serializeExamSummary(exam),
    detail: {
      classStats: {
        total: 50,
        avgScore: 82.5,
        maxScore: 98,
        minScore: 65,
        excellentRate: 35,
        passRate: 92,
      },
      weakPoints: [
        { name: '函数单调性', wrongCount: 12, errorRate: 24 },
        { name: '导数应用', wrongCount: 18, errorRate: 36 },
      ],
      questions: exam.papers.flatMap(paper =>
        paper.questions.map(q => {
          const preset = questionPresetMap[q.no] || {}
          return {
            no: q.no,
            type: q.type,
            topic: q.topic,
            accuracy: preset.accuracy ?? 80,
            answer: preset.answer || '待补充',
            analysis: preset.analysis || '待补充',
          }
        })
      ),
    },
  }
}

export async function getTeacherExamGrading(type) {
  const exams = await prisma.exam.findMany({
    where: { status: type === 'completed' ? '已结束' : '阅卷进行中' },
    take: 10,
    orderBy: { examTime: 'desc' },
  })

  return exams.map(exam => ({
    id: Number(exam.id),
    name: exam.name,
    class: exam.className,
    subject: exam.subject,
    examTime: exam.examTime,
    status: exam.status,
    submitCount: Math.floor(Math.random() * 30) + 20,
    totalCount: 50,
  }))
}

export async function getTeacherPractices() {
  const practices = await prisma.practice.findMany({
    orderBy: { publishTime: 'desc' },
  })
  return practices.map(p => ({
    id: Number(p.id),
    name: p.name,
    publishTime: p.publishTime,
    submitCount: p.submitCount,
    totalCount: p.totalCount,
    completion: p.completion,
  }))
}

export async function getTeacherPracticeMonthly() {
  const practices = await prisma.practice.findMany({
    orderBy: { publishTime: 'asc' },
  })

  const monthMap = {}
  for (const p of practices) {
    const month = `${new Date(p.publishTime).getMonth() + 1}月`
    if (!monthMap[month]) {
      monthMap[month] = { month, count: 0, participation: 0, avgScore: 0 }
    }
    monthMap[month].count++
    monthMap[month].participation += p.totalCount > 0 ? Math.round((p.submitCount / p.totalCount) * 100) : 0
  }

  const data = Object.values(monthMap).map(m => ({
    ...m,
    participation: m.count > 0 ? Math.round(m.participation / m.count) : 0,
    avgScore: Math.floor(Math.random() * 15) + 75,
  }))

  return {
    months: data.map(d => d.month),
    data,
  }
}

export async function getTeacherPracticeDetail(id) {
  const practice = await prisma.practice.findUnique({
    where: { id: BigInt(id) },
  })
  if (!practice) {
    return null
  }

  return {
    name: practice.name,
    publishTime: practice.publishTime,
    submitCount: practice.submitCount,
    totalCount: practice.totalCount,
    completion: practice.completion,
    classStats: {
      total: practice.totalCount,
      avgScore: 82.5,
      maxScore: 98,
      minScore: 65,
      excellentRate: 35,
      passRate: 92,
    },
    weakPoints: [
      { name: '函数单调性', wrongCount: 12, errorRate: 24 },
      { name: '导数应用', wrongCount: 18, errorRate: 36 },
    ],
    questions: [
      { no: 1, type: '选择题', topic: '集合运算', accuracy: 92 },
      { no: 2, type: '填空题', topic: '函数图像', accuracy: 78 },
    ],
  }
}

export async function getTeacherSchoolPapers() {
  const papers = await prisma.schoolPaper.findMany({
    orderBy: { publishTime: 'desc' },
  })
  return papers.map(p => ({
    id: Number(p.id),
    name: p.name,
    publishTime: p.publishTime,
    submitCount: p.submitCount,
    totalCount: p.totalCount,
    completion: p.completion,
  }))
}

export async function getTeacherSchoolPaperDetail(id) {
  const paper = await prisma.schoolPaper.findUnique({
    where: { id: BigInt(id) },
  })
  if (!paper) {
    return null
  }

  return {
    name: paper.name,
    publishTime: paper.publishTime,
    submitCount: paper.submitCount,
    totalCount: paper.totalCount,
    completion: paper.completion,
    classStats: {
      total: paper.totalCount,
      avgScore: 86.2,
      maxScore: 100,
      minScore: 58,
      excellentRate: 42,
      passRate: 96,
    },
    weakPoints: [
      { name: '复合函数', wrongCount: 14, errorRate: 29 },
      { name: '函数零点', wrongCount: 10, errorRate: 21 },
    ],
    questions: [
      { no: 1, type: '选择题', topic: '函数概念', accuracy: 94 },
      { no: 2, type: '填空题', topic: '函数定义域', accuracy: 86 },
    ],
  }
}

export async function getTeacherHomeworkReports(query) {
  const where = {}
  if (query.grade && query.grade !== '全部') {
    where.grade = query.grade
  }
  if (String(query.generatedOnly) === 'true') {
    where.status = '已生成报告'
  }

  const list = await prisma.homework.findMany({
    where,
    orderBy: { publishTime: 'desc' },
  })

  return {
    list: list.map(h => ({
      id: Number(h.id),
      name: h.name,
      grade: h.grade,
      creator: h.creator,
      publishTime: h.publishTime,
      subject: h.subject,
      status: h.status,
    })),
    total: list.length,
  }
}

export async function getTeacherHomeworkPublish(query) {
  const where = {}
  if (query.subject && query.subject !== '全部') {
    where.subject = query.subject
  }
  if (query.type) {
    where.type = query.type
  }
  if (query.status && query.status !== '全部') {
    where.status = query.status
  }

  const list = await prisma.homework.findMany({
    where,
    orderBy: { publishTime: 'desc' },
  })

  return {
    list: list.map(h => ({
      id: Number(h.id),
      name: h.name,
      grade: h.grade,
      subject: h.subject,
      creator: h.creator,
      publishTime: h.publishTime,
      type: h.type,
      status: h.status,
    })),
    total: list.length,
  }
}

export async function getTeacherHomeworkFilters() {
  return {
    subjects: ['全部', '语文', '数学', '英语', '物理', '化学', '生物'],
    types: ['课后作业', '校本作业'],
    statuses: ['全部', '待发布', '已发布', '草稿'],
  }
}
