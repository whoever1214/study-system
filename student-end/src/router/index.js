import { createRouter, createWebHistory } from 'vue-router'

const HomePage = () => import('../views/HomePage.vue')
const ReportCenter = () => import('../views/ReportCenter.vue')
const ReportDetail = () => import('../views/ReportDetail.vue')
const QuestionAnalysis = () => import('../views/QuestionAnalysis.vue')
const ErrorBook = () => import('../views/ErrorBook.vue')
const RetryTraining = () => import('../views/RetryTraining.vue')
const TaskCenter = () => import('../views/TaskCenter.vue')
const TaskExecution = () => import('../views/TaskExecution.vue')
const PersonalCenter = () => import('../views/PersonalCenter.vue')

const routes = [
  { path: '/', name: 'Home', component: HomePage, meta: { title: '首页' } },
  { path: '/reports', name: 'ReportCenter', component: ReportCenter, meta: { title: '成绩报告' } },
  { path: '/reports/:id', name: 'ReportDetail', component: ReportDetail, meta: { title: '报告详情' } },
  { path: '/reports/:id/analysis', name: 'QuestionAnalysis', component: QuestionAnalysis, meta: { title: '试题解析' } },
  { path: '/error-book', name: 'ErrorBook', component: ErrorBook, meta: { title: '错题本' } },
  { path: '/error-book/:id/retry', name: 'RetryTraining', component: RetryTraining, meta: { title: '再练训练' } },
  { path: '/tasks', name: 'TaskCenter', component: TaskCenter, meta: { title: '学习任务' } },
  { path: '/tasks/:id/execute', name: 'TaskExecution', component: TaskExecution, meta: { title: '任务执行' } },
  { path: '/profile', name: 'PersonalCenter', component: PersonalCenter, meta: { title: '个人中心' } }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  document.title = `${to.meta.title || '学生端'} - 智慧教学平台`
  next()
})

export default router
