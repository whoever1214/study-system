import { createRouter, createWebHistory } from 'vue-router'

// 懒加载页面组件
const HomePage = () => import('../views/HomePage.vue')
const TeachingMonitor = () => import('../views/TeachingMonitor.vue')
const TestReport = () => import('../views/TestReport.vue')
const PrecisionTeaching = () => import('../views/PrecisionTeaching.vue')
const ExamGrading = () => import('../views/ExamGrading.vue')
const HomeworkReport = () => import('../views/HomeworkReport.vue')
const HomeworkPublish = () => import('../views/HomeworkPublish.vue')
const PersonalCenter = () => import('../views/PersonalCenter.vue')

// 新增页面
const ExamOverView = () => import('../views/ExamOverView.vue')
const OneTopicPage = () => import('../views/OneTopicPage.vue')
const PaperClassAnalysis = () => import('../views/PaperClassAnalysis.vue')
const ExamStudentScore = () => import('../views/ExamStudentScore.vue')
const ExamReportDetail = () => import('../views/ExamReportDetail.vue')

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomePage,
    meta: { title: '首页' }
  },
  {
    path: '/monitor',
    name: 'TeachingMonitor',
    component: TeachingMonitor,
    meta: { title: '教学监管' }
  },
  {
    path: '/report',
    name: 'TestReport',
    component: TestReport,
    meta: { title: '测试报告' }
  },
  {
    path: '/exam-overview',
    name: 'ExamOverView',
    component: ExamOverView,
    meta: { title: '考试概览' }
  },
  {
    path: '/one-topic',
    name: 'OneTopicPage',
    component: OneTopicPage,
    meta: { title: '单题分析' }
  },
  {
    path: '/paper-class',
    name: 'PaperClassAnalysis',
    component: PaperClassAnalysis,
    meta: { title: '试卷班级分析' }
  },
  {
    path: '/exam-student',
    name: 'ExamStudentScore',
    component: ExamStudentScore,
    meta: { title: '学生成绩' }
  },
  {
    path: '/exam-report-detail',
    name: 'ExamReportDetail',
    component: ExamReportDetail,
    meta: { title: '考试报告详情' }
  },
  {
    path: '/teaching',
    name: 'PrecisionTeaching',
    component: PrecisionTeaching,
    meta: { title: '精准教学' }
  },
  {
    path: '/grading',
    name: 'ExamGrading',
    component: ExamGrading,
    meta: { title: '考试阅卷' }
  },
  {
    path: '/homework-report',
    name: 'HomeworkReport',
    component: HomeworkReport,
    meta: { title: '作业报告' }
  },
  {
    path: '/homework-publish',
    name: 'HomeworkPublish',
    component: HomeworkPublish,
    meta: { title: '作业发布' }
  },
  {
    path: '/personal-center',
    name: 'PersonalCenter',
    component: PersonalCenter,
    meta: { title: '个人中心' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫 - 更新页面标题
router.beforeEach((to, from, next) => {
  document.title = `${to.meta.title || '智慧教学平台'} - 智慧教学平台`
  next()
})

export default router
