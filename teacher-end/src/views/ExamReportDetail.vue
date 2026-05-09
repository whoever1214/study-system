<template>
  <div class="exam-report-detail">
    <AppNavBar />
    
    <div class="page-container">
      <!-- 面包屑导航 -->
      <div class="breadcrumb">
        <router-link to="/" class="breadcrumb-item">智慧教学平台</router-link>
        <span class="breadcrumb-separator">/</span>
        <router-link to="/report" class="breadcrumb-item">测试报告</router-link>
        <span class="breadcrumb-separator">/</span>
        <span class="breadcrumb-item current">{{ testInfo.name }}</span>
        <span class="breadcrumb-separator">/</span>
        <span class="breadcrumb-item current">报告详情</span>
      </div>

      <!-- 测试基本信息 -->
      <div class="test-header-info">
        <div class="test-title">
          <h1>{{ testInfo.name }}</h1>
          <StatusBadge :status="testInfo.status" />
        </div>
        <div class="test-meta">
          <span><i class="icon">📅</i> 考试时间：{{ testInfo.examTime }}</span>
          <span><i class="icon">🏠</i> 班级：{{ testInfo.class }}</span>
          <span><i class="icon">📚</i> 学科：{{ testInfo.subject }}</span>
        </div>
      </div>

      <!-- 标签页导航 -->
      <div class="tabs-container">
        <div class="tabs-header">
          <button 
            v-for="tab in tabs" 
            :key="tab.key"
            class="tab-item"
            :class="{ active: activeTab === tab.key }"
            @click="activeTab = tab.key"
          >
            <component :is="tab.icon" class="tab-icon" />
            {{ tab.label }}
          </button>
        </div>
      </div>

      <!-- 标签页内容 -->
      <div class="tab-content">
        <!-- 考试概览 -->
        <div v-if="activeTab === 'overview'" class="tab-panel">
          <div class="overview-section">
            <!-- 统计卡片 -->
            <div class="stats-cards">
              <div class="stat-card">
                <div class="stat-icon blue">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                    <circle cx="9" cy="7" r="4"/>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                  </svg>
                </div>
                <div class="stat-content">
                  <span class="stat-value">{{ classStats.total }}</span>
                  <span class="stat-label">总人数</span>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon green">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
                    <polyline points="17 6 23 6 23 12"/>
                  </svg>
                </div>
                <div class="stat-content">
                  <span class="stat-value">{{ classStats.avgScore }}</span>
                  <span class="stat-label">平均分</span>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon orange">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                  </svg>
                </div>
                <div class="stat-content">
                  <span class="stat-value">{{ classStats.maxScore }}</span>
                  <span class="stat-label">最高分</span>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon purple">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="12" y1="20" x2="12" y2="10"/>
                    <line x1="18" y1="20" x2="18" y2="4"/>
                    <line x1="6" y1="20" x2="6" y2="16"/>
                  </svg>
                </div>
                <div class="stat-content">
                  <span class="stat-value">{{ classStats.minScore }}</span>
                  <span class="stat-label">最低分</span>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon teal">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                    <polyline points="22 4 12 14.01 9 11.01"/>
                  </svg>
                </div>
                <div class="stat-content">
                  <span class="stat-value highlight">{{ classStats.excellentRate }}%</span>
                  <span class="stat-label">优秀率</span>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon indigo">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/>
                  </svg>
                </div>
                <div class="stat-content">
                  <span class="stat-value highlight">{{ classStats.passRate }}%</span>
                  <span class="stat-label">及格率</span>
                </div>
              </div>
            </div>

            <!-- 分数分布图表 -->
            <div class="chart-section">
              <h3 class="section-title">分数分布</h3>
              <div class="chart-container">
                <div class="bar-chart">
                  <div 
                    v-for="item in scoreDistributionWithColor" 
                    :key="item.range"
                    class="bar-item"
                  >
                    <div class="bar-label">{{ item.range }}</div>
                    <div class="bar-wrapper">
                      <div 
                        class="bar" 
                        :style="{ height: item.percent + '%', background: item.color }"
                      ></div>
                    </div>
                    <div class="bar-value">{{ item.count }}人</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 参考人数统计 -->
            <div class="chart-section">
              <h3 class="section-title">参考情况</h3>
              <div class="participation-stats">
                <div class="participation-item">
                  <span class="participation-label">实考人数</span>
                  <span class="participation-value">{{ participation.actual }}</span>
                </div>
                <div class="participation-item">
                  <span class="participation-label">缺考人数</span>
                  <span class="participation-value absent">{{ participation.absent }}</span>
                </div>
                <div class="participation-item">
                  <span class="participation-label">参考率</span>
                  <span class="participation-value">{{ participation.rate }}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 单题分析 -->
        <div v-if="activeTab === 'single'" class="tab-panel">
          <div class="single-topic-section">
            <!-- 题目列表 -->
            <div class="question-list">
              <h3 class="section-title">题目列表</h3>
              <div class="question-cards">
                <div 
                  v-for="q in questionCards" 
                  :key="q.no"
                  class="question-card"
                  :class="{ selected: selectedQuestion?.no === q.no }"
                  @click="selectedQuestion = q"
                >
                  <div class="q-header">
                    <span class="q-no">第{{ q.no }}题</span>
                    <span class="q-type">{{ q.type }}</span>
                  </div>
                  <div class="q-topic">{{ q.topic }}</div>
                  <div class="q-accuracy" :class="q.accuracyClass">
                    正答率：{{ q.accuracy }}%
                  </div>
                </div>
              </div>
            </div>

            <!-- 题目详情 -->
            <div v-if="selectedQuestion" class="question-detail">
              <h3 class="section-title">题目详情 - 第{{ selectedQuestion.no }}题</h3>
              
              <div class="detail-card">
                <div class="detail-row">
                  <span class="detail-label">题型</span>
                  <span class="detail-value">{{ selectedQuestion.type }}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">知识点</span>
                  <span class="detail-value">{{ selectedQuestion.topic }}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">正答率</span>
                    <span class="detail-value" :class="selectedQuestionStats.accuracyClass">
                      {{ selectedQuestion.accuracy }}%
                    </span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">正确答案</span>
                  <span class="detail-value answer">{{ selectedQuestion.answer }}</span>
                </div>
              </div>

              <div class="answer-analysis">
                <h4>答案解析</h4>
                <p>{{ selectedQuestion.analysis }}</p>
              </div>

              <!-- 正确率图表 -->
              <div class="accuracy-chart">
                <div class="donut-chart">
                  <svg viewBox="0 0 36 36" class="circular-chart">
                    <path class="circle-bg"
                      d="M18 2.0845
                        a 15.9155 15.9155 0 0 1 0 31.831
                        a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path class="circle"
                      :stroke-dasharray="selectedQuestion.accuracy + ', 100'"
                      d="M18 2.0845
                        a 15.9155 15.9155 0 0 1 0 31.831
                        a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <text x="18" y="20.35" class="percentage">{{ selectedQuestion.accuracy }}%</text>
                  </svg>
                  <span class="donut-label">正答率</span>
                </div>
                <div class="accuracy-stats">
                  <div class="acc-item correct">
                      <span class="acc-count">{{ selectedQuestionStats.correctCount }}</span>
                    <span class="acc-label">正确人数</span>
                  </div>
                  <div class="acc-item wrong">
                      <span class="acc-count">{{ selectedQuestionStats.wrongCount }}</span>
                    <span class="acc-label">错误人数</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 卷面分析 -->
        <div v-if="activeTab === 'paper'" class="tab-panel">
          <div class="paper-section">
            <!-- 班级选择 -->
            <div class="class-tabs">
              <button 
                v-for="cls in classList" 
                :key="cls"
                class="class-tab"
                :class="{ active: selectedClass === cls }"
                @click="selectedClass = cls"
              >
                {{ cls }}
              </button>
            </div>

            <!-- 班级统计 -->
            <div class="class-stats">
              <div class="stat-card small">
                <span class="stat-value">{{ classStats.total }}</span>
                <span class="stat-label">参考人数</span>
              </div>
              <div class="stat-card small">
                <span class="stat-value">{{ classStats.avgScore }}</span>
                <span class="stat-label">平均分</span>
              </div>
              <div class="stat-card small">
                <span class="stat-value">{{ classStats.maxScore }}</span>
                <span class="stat-label">最高分</span>
              </div>
              <div class="stat-card small">
                <span class="stat-value">{{ classStats.minScore }}</span>
                <span class="stat-label">最低分</span>
              </div>
            </div>

            <!-- 逐题分析表格 -->
            <div class="question-table-section">
              <h3 class="section-title">逐题分析</h3>
              <table class="question-table">
                <thead>
                  <tr>
                    <th>题号</th>
                    <th>题型</th>
                    <th>知识点</th>
                    <th>正确人数</th>
                    <th>错误人数</th>
                    <th>正答率</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="q in questionRows" :key="q.no">
                    <td>第{{ q.no }}题</td>
                    <td>{{ q.type }}</td>
                    <td>{{ q.topic }}</td>
                    <td class="correct">{{ q.correctCount }}</td>
                    <td class="wrong">{{ q.wrongCount }}</td>
                    <td>
                      <div class="accuracy-cell">
                        <div class="accuracy-bar-wrapper">
                          <div 
                            class="accuracy-bar-fill"
                            :style="{ width: q.accuracy + '%' }"
                            :class="q.accuracyClass"
                          ></div>
                        </div>
                        <span :class="q.accuracyClass">{{ q.accuracy }}%</span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- 薄弱知识点 -->
            <div class="weak-points-section">
              <h3 class="section-title">薄弱知识点</h3>
              <div class="weak-points-list">
                <div v-for="wp in weakPoints" :key="wp.name" class="weak-point-card">
                  <div class="wp-header">
                    <span class="wp-name">{{ wp.name }}</span>
                    <span class="wp-rate error">{{ wp.errorRate }}%</span>
                  </div>
                  <div class="wp-progress">
                    <div class="wp-bar">
                      <div class="wp-fill" :style="{ width: wp.errorRate + '%' }"></div>
                    </div>
                  </div>
                  <span class="wp-count">{{ wp.wrongCount }}人错误</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 学生成绩 -->
        <div v-if="activeTab === 'student'" class="tab-panel">
          <div class="student-section">
            <!-- 学生搜索/筛选 -->
            <div class="student-filters">
              <input 
                v-model="studentSearch" 
                type="text" 
                class="search-input" 
                placeholder="搜索学生姓名..."
              />
              <select v-model="sortBy" class="sort-select">
                <option value="rank">按排名</option>
                <option value="score">按分数</option>
                <option value="name">按姓名</option>
              </select>
            </div>

            <!-- 学生列表 -->
            <div class="student-table-wrapper">
              <table class="student-table">
                <thead>
                  <tr>
                    <th>排名</th>
                    <th>姓名</th>
                    <th>分数</th>
                    <th>错题数</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="student in paginatedStudents" :key="student.id">
                    <td>
                      <span class="rank-badge" :class="getRankClass(student.rank)">
                        {{ student.rank }}
                      </span>
                    </td>
                    <td>{{ student.name }}</td>
                    <td class="score" :class="getScoreClass(student.score)">{{ student.score }}</td>
                    <td>{{ student.wrongQuestions?.length || 0 }}题</td>
                    <td>
                      <button class="btn-link" @click="viewStudentDetail(student)">查看详情</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- 分页 -->
            <div class="pagination">
              <button :disabled="currentPage === 1" @click="currentPage--">上一页</button>
              <span>第 {{ currentPage }} / {{ totalPages }} 页</span>
              <button :disabled="currentPage === totalPages" @click="currentPage++">下一页</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 学生详情弹窗 -->
    <Teleport to="body">
      <div v-show="showStudentDetail" class="modal-overlay" @click.self="showStudentDetail = false">
        <div class="modal-content">
          <div class="modal-header">
            <h3>学生详情 - {{ currentStudent?.name }}</h3>
            <button class="modal-close" @click="showStudentDetail = false">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
          <div class="modal-body">
            <div class="student-summary">
              <div class="summary-item">
                <span class="summary-label">得分</span>
                <span class="summary-value">{{ currentStudent?.score }}</span>
              </div>
              <div class="summary-item">
                <span class="summary-label">排名</span>
                <span class="summary-value">第{{ currentStudent?.rank }}名</span>
              </div>
              <div class="summary-item">
                <span class="summary-label">错题数</span>
                <span class="summary-value error">{{ currentStudent?.wrongQuestions?.length || 0 }}题</span>
              </div>
            </div>

            <div class="wrong-questions-section">
              <h4>错题列表</h4>
              <div v-if="currentStudent?.wrongQuestions?.length" class="wrong-list">
                <div v-for="qno in currentStudent.wrongQuestions" :key="qno" class="wrong-item">
                  <span class="wrong-no">第{{ qno }}题</span>
                  <span class="wrong-topic">{{ questionTopicMap[qno] || '' }}</span>
                </div>
              </div>
              <div v-else class="no-wrong">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                  <polyline points="22 4 12 14.01 9 11.01"/>
                </svg>
                <span>太棒了！全部正确！</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import AppNavBar from '../components/AppNavBar.vue'
import StatusBadge from '../components/StatusBadge.vue'
import { fetchExamReport } from '../services/api.js'

const route = useRoute()

// 测试信息
const testInfo = ref({
  name: '高三数学月考',
  examTime: '2025-01-15',
  class: '高三(1)班',
  subject: '数学',
  status: '已完成',
  id: 1
})

// 标签页
const activeTab = ref('overview')
const tabs = [
  { key: 'overview', label: '考试概览', icon: '📊' },
  { key: 'single', label: '单题分析', icon: '📝' },
  { key: 'paper', label: '卷面分析', icon: '📋' },
  { key: 'student', label: '学生成绩', icon: '👥' }
]

// 班级统计
const classStats = ref({
  total: 45,
  avgScore: 78.5,
  maxScore: 98,
  minScore: 52,
  excellentRate: 35,
  passRate: 88
})

// 分数分布
const scoreDistribution = ref([
  { range: '90-100', count: 12, percent: 80 },
  { range: '80-89', count: 15, percent: 100 },
  { range: '70-79', count: 10, percent: 67 },
  { range: '60-69', count: 5, percent: 33 },
  { range: '0-59', count: 3, percent: 20 }
])

// 参考情况
const participation = ref({
  actual: 45,
  absent: 2,
  rate: 95.7
})

// 题目列表
const questions = ref([
  { no: 1, type: '选择题', topic: '集合运算', accuracy: 92, answer: 'A', analysis: '考察集合的交集运算...' },
  { no: 2, type: '选择题', topic: '函数性质', accuracy: 85, answer: 'B', analysis: '考察函数的奇偶性...' },
  { no: 3, type: '选择题', topic: '数列', accuracy: 78, answer: 'C', analysis: '考察等差数列求和...' },
  { no: 4, type: '填空题', topic: '立体几何', accuracy: 65, answer: '√3', analysis: '考察空间向量...' },
  { no: 5, type: '解答题', topic: '解析几何', accuracy: 58, answer: '详见解答', analysis: '考察圆锥曲线...' },
  { no: 6, type: '解答题', topic: '导数应用', accuracy: 45, answer: '详见解答', analysis: '考察导数的综合应用...' }
])

const selectedQuestion = ref(null)

// 班级列表
const classList = ref(['高三(1)班', '高三(2)班', '高三(3)班'])
const selectedClass = ref('高三(1)班')

// 薄弱知识点
const weakPoints = ref([
  { name: '导数应用', errorRate: 55, wrongCount: 25 },
  { name: '解析几何', errorRate: 42, wrongCount: 19 },
  { name: '立体几何', errorRate: 35, wrongCount: 16 }
])

// 学生相关
const students = ref([
  { id: 1, name: '张伟', score: 98, rank: 1, wrongQuestions: [] },
  { id: 2, name: '李娜', score: 95, rank: 2, wrongQuestions: [6] },
  { id: 3, name: '王强', score: 92, rank: 3, wrongQuestions: [6] },
  { id: 4, name: '刘洋', score: 88, rank: 4, wrongQuestions: [5, 6] },
  { id: 5, name: '陈明', score: 85, rank: 5, wrongQuestions: [4, 6] },
  { id: 6, name: '赵雪', score: 82, rank: 6, wrongQuestions: [4, 5, 6] },
  { id: 7, name: '孙莉', score: 78, rank: 7, wrongQuestions: [3, 5, 6] },
  { id: 8, name: '周涛', score: 75, rank: 8, wrongQuestions: [3, 4, 5, 6] },
  { id: 9, name: '吴敏', score: 72, rank: 9, wrongQuestions: [3, 4, 5, 6] },
  { id: 10, name: '郑杰', score: 68, rank: 10, wrongQuestions: [2, 3, 4, 5, 6] }
])

const studentSearch = ref('')
const debouncedStudentSearch = ref('')
const sortBy = ref('rank')
const currentPage = ref(1)
const pageSize = 10
let studentSearchTimer = null

watch(studentSearch, (value) => {
  if (studentSearchTimer) {
    clearTimeout(studentSearchTimer)
  }

  studentSearchTimer = setTimeout(() => {
    debouncedStudentSearch.value = value.trim()
  }, 120)
})

watch([debouncedStudentSearch, sortBy], () => {
  currentPage.value = 1
})

onBeforeUnmount(() => {
  if (studentSearchTimer) {
    clearTimeout(studentSearchTimer)
  }
})

const scoreDistributionWithColor = computed(() => {
  return scoreDistribution.value.map(item => ({
    ...item,
    color: getBarColor(item.range)
  }))
})

const questionCards = computed(() => {
  return questions.value.map(question => ({
    ...question,
    accuracyClass: getAccuracyClass(question.accuracy)
  }))
})

const questionRows = computed(() => {
  return questionCards.value.map(question => ({
    ...question,
    correctCount: Math.round(question.accuracy * classStats.value.total / 100),
    wrongCount: Math.round((100 - question.accuracy) * classStats.value.total / 100)
  }))
})

const selectedQuestionStats = computed(() => {
  if (!selectedQuestion.value) {
    return {
      accuracyClass: '',
      correctCount: 0,
      wrongCount: 0
    }
  }

  return {
    accuracyClass: getAccuracyClass(selectedQuestion.value.accuracy),
    correctCount: Math.round(selectedQuestion.value.accuracy * classStats.value.total / 100),
    wrongCount: Math.round((100 - selectedQuestion.value.accuracy) * classStats.value.total / 100)
  }
})

const questionTopicMap = computed(() => {
  return questions.value.reduce((map, question) => {
    map[question.no] = `${question.type} - ${question.topic}`
    return map
  }, {})
})

const searchedStudents = computed(() => {
  const keyword = debouncedStudentSearch.value

  if (!keyword) {
    return students.value
  }

  return students.value.filter(student => student.name.includes(keyword))
})

const sortedStudents = computed(() => {
  const result = [...searchedStudents.value]

  if (sortBy.value === 'rank') {
    result.sort((a, b) => a.rank - b.rank)
  } else if (sortBy.value === 'score') {
    result.sort((a, b) => b.score - a.score)
  } else {
    result.sort((a, b) => a.name.localeCompare(b.name))
  }

  return result
})

const paginatedStudents = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return sortedStudents.value.slice(start, start + pageSize)
})

const totalPages = computed(() => Math.max(1, Math.ceil(sortedStudents.value.length / pageSize)))

// 学生详情弹窗
const showStudentDetail = ref(false)
const currentStudent = ref(null)

const viewStudentDetail = (student) => {
  currentStudent.value = student
  showStudentDetail.value = true
}

// 工具函数
const getAccuracyClass = (accuracy) => {
  if (accuracy >= 80) return 'good'
  if (accuracy >= 60) return 'medium'
  return 'poor'
}

const getBarColor = (range) => {
  if (range === '90-100') return '#27ae60'
  if (range === '80-89') return '#5D9CEC'
  if (range === '70-79') return '#f39c12'
  if (range === '60-69') return '#e67e22'
  return '#e74c3c'
}

const getRankClass = (rank) => {
  if (rank === 1) return 'rank-1'
  if (rank === 2) return 'rank-2'
  if (rank === 3) return 'rank-3'
  return ''
}

const getScoreClass = (score) => {
  if (score >= 90) return 'excellent'
  if (score >= 60) return 'pass'
  return 'fail'
}

// 初始化
onMounted(async () => {
  const testId = route.query.testId
  const subject = route.query.subject
  const className = route.query.class

  if (testId) {
    try {
      const report = await fetchExamReport(testId)
      if (report) {
        testInfo.value = {
          id: report.id,
          name: report.name || testInfo.value.name,
          examTime: report.examTime || testInfo.value.examTime,
          class: report.class || className || testInfo.value.class,
          subject: report.subject || subject || testInfo.value.subject,
          status: report.status || '已完成',
        }

        if (report.detail?.classStats) {
          classStats.value = report.detail.classStats
          participation.value = {
            actual: report.detail.classStats.total,
            absent: 0,
            rate: 100,
          }
        }

        if (Array.isArray(report.detail?.weakPoints) && report.detail.weakPoints.length) {
          weakPoints.value = report.detail.weakPoints
        }

        if (Array.isArray(report.detail?.questions) && report.detail.questions.length) {
          questions.value = report.detail.questions.map(question => ({
            ...question,
            answer: question.answer || '待补充',
            analysis: question.analysis || '待补充',
          }))
        }
      }
    } catch (error) {
      console.error('加载考试报告详情失败:', error)
      testInfo.value = {
        ...testInfo.value,
        id: Number(testId),
        class: className || testInfo.value.class,
        subject: subject || testInfo.value.subject,
      }
    }
  }
  
  // 默认选中第一题
  if (questions.value.length > 0) {
    selectedQuestion.value = questions.value[0]
  }
})
</script>

<style scoped>
.exam-report-detail { min-height: 100vh; background: var(--bg-main); }

.page-container { max-width: 1400px; margin: 0 auto; padding: var(--space-lg); }

/* 面包屑导航 */
.breadcrumb {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-md) var(--space-lg);
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  margin-bottom: var(--space-lg);
  font-size: 14px;
}

.breadcrumb-item {
  color: var(--text-secondary);
  text-decoration: none;
  transition: color 0.3s ease;
}

.breadcrumb-item:hover {
  color: var(--primary);
}

.breadcrumb-item.current {
  color: var(--text-primary);
  font-weight: 500;
}

.breadcrumb-separator {
  color: var(--text-muted);
}

/* 测试头部信息 */
.test-header-info {
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-lg);
  padding: var(--space-xl);
  margin-bottom: var(--space-xl);
}

.test-title {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  margin-bottom: var(--space-md);
}

.test-title h1 { font-size: 24px; color: var(--text-primary); margin: 0; }

.test-meta {
  display: flex;
  gap: var(--space-xl);
  color: var(--text-secondary);
  font-size: 14px;
}

.test-meta .icon { margin-right: var(--space-xs); }

/* 标签页 */
.tabs-container {
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-lg);
  margin-bottom: var(--space-xl);
  overflow: hidden;
}

.tabs-header {
  display: flex;
  background: rgba(93, 156, 236, 0.05);
  border-bottom: 1px solid var(--glass-border);
}

.tab-item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  padding: var(--space-md) var(--space-lg);
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
}

.tab-item::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--primary);
  transform: scaleX(0);
  transition: transform 0.3s ease;
}

.tab-item:hover {
  background: rgba(93, 156, 236, 0.1);
  color: var(--primary);
}

.tab-item.active {
  color: var(--primary);
  background: var(--bg-white);
}

.tab-item.active::after {
  transform: scaleX(1);
}

.tab-icon { font-size: 18px; }

/* 内容区域 */
.tab-content {
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-lg);
  padding: var(--space-xl);
  min-height: 500px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 var(--space-lg) 0;
  padding-bottom: var(--space-sm);
  border-bottom: 1px solid var(--glass-border);
}

/* 统计卡片 */
.stats-cards {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: var(--space-md);
  margin-bottom: var(--space-xl);
}

.stat-card {
  background: var(--bg-white);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  padding: var(--space-lg);
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.stat-card.small {
  padding: var(--space-md);
  flex-direction: column;
  text-align: center;
}

.stat-card.small .stat-value { font-size: 20px; }

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-icon svg { width: 24px; height: 24px; color: white; }
.stat-icon.blue { background: linear-gradient(135deg, #5D9CEC, #4A89DC); }
.stat-icon.green { background: linear-gradient(135deg, #27ae60, #2ecc71); }
.stat-icon.orange { background: linear-gradient(135deg, #f39c12, #f1c40f); }
.stat-icon.purple { background: linear-gradient(135deg, #9b59b6, #8e44ad); }
.stat-icon.teal { background: linear-gradient(135deg, #1abc9c, #16a085); }
.stat-icon.indigo { background: linear-gradient(135deg, #3498db, #2980b9); }

.stat-content { display: flex; flex-direction: column; }
.stat-value { font-size: 28px; font-weight: 700; color: var(--text-primary); }
.stat-value.highlight { color: var(--primary); }
.stat-label { font-size: 13px; color: var(--text-muted); }

/* 图表区域 */
.chart-section {
  background: var(--bg-white);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  padding: var(--space-lg);
  margin-bottom: var(--space-lg);
}

.bar-chart {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  height: 200px;
  padding-top: var(--space-lg);
}

.bar-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-xs);
}

.bar-label { font-size: 12px; color: var(--text-muted); }
.bar-wrapper { width: 40px; height: 150px; background: rgba(0,0,0,0.05); border-radius: var(--radius-sm); overflow: hidden; }
.bar { width: 100%; border-radius: var(--radius-sm); transition: height 0.3s ease; }
.bar-value { font-size: 12px; color: var(--text-secondary); }

/* 参考情况 */
.participation-stats {
  display: flex;
  justify-content: space-around;
  padding: var(--space-lg) 0;
}

.participation-item {
  text-align: center;
}

.participation-label { display: block; font-size: 14px; color: var(--text-muted); margin-bottom: var(--space-xs); }
.participation-value { font-size: 32px; font-weight: 700; color: var(--primary); }
.participation-value.absent { color: #e74c3c; }

/* 单题分析 */
.single-topic-section {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: var(--space-lg);
}

.question-list { }

.question-cards {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  max-height: 500px;
  overflow-y: auto;
}

.question-card {
  background: var(--bg-white);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  padding: var(--space-md);
  cursor: pointer;
  transition: all 0.3s ease;
}

.question-card:hover {
  border-color: var(--primary);
  box-shadow: 0 2px 8px rgba(93, 156, 236, 0.15);
}

.question-card.selected {
  border-color: var(--primary);
  background: rgba(93, 156, 236, 0.05);
}

.q-header { display: flex; justify-content: space-between; margin-bottom: var(--space-xs); }
.q-no { font-weight: 600; color: var(--text-primary); }
.q-type { font-size: 12px; color: var(--text-muted); }
.q-topic { font-size: 13px; color: var(--text-secondary); margin-bottom: var(--space-xs); }
.q-accuracy { font-size: 12px; font-weight: 600; }
.q-accuracy.good { color: #27ae60; }
.q-accuracy.medium { color: #f39c12; }
.q-accuracy.poor { color: #e74c3c; }

/* 题目详情 */
.question-detail { }

.detail-card {
  background: var(--bg-white);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  padding: var(--space-lg);
  margin-bottom: var(--space-lg);
}

.detail-row {
  display: flex;
  justify-content: space-between;
  padding: var(--space-sm) 0;
  border-bottom: 1px solid var(--glass-border);
}

.detail-row:last-child { border-bottom: none; }
.detail-label { color: var(--text-muted); }
.detail-value { font-weight: 500; color: var(--text-primary); }
.detail-value.answer { color: #27ae60; font-weight: 600; }
.detail-value.good { color: #27ae60; }
.detail-value.medium { color: #f39c12; }
.detail-value.poor { color: #e74c3c; }

.answer-analysis {
  background: rgba(93, 156, 236, 0.05);
  border-radius: var(--radius-md);
  padding: var(--space-lg);
  margin-bottom: var(--space-lg);
}

.answer-analysis h4 { margin: 0 0 var(--space-sm) 0; color: var(--text-primary); }
.answer-analysis p { margin: 0; color: var(--text-secondary); line-height: 1.6; }

.accuracy-chart {
  display: flex;
  align-items: center;
  gap: var(--space-xl);
  padding: var(--space-lg);
  background: var(--bg-white);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
}

.donut-chart {
  position: relative;
  width: 120px;
  height: 120px;
}

.circular-chart { display: block; margin: 0 auto; max-width: 100%; }
.circle-bg { fill: none; stroke: #eee; stroke-width: 3.8; }
.circle { fill: none; stroke: #5D9CEC; stroke-width: 2.8; stroke-linecap: round; animation: progress 1s ease-out forwards; }
.percentage { fill: var(--text-primary); font-size: 0.5em; text-anchor: middle; font-weight: 600; }
.donut-label { text-align: center; font-size: 14px; color: var(--text-muted); margin-top: var(--space-sm); }

@keyframes progress { 0% { stroke-dasharray: 0 100; } }

.accuracy-stats {
  display: flex;
  gap: var(--space-xl);
}

.acc-item { text-align: center; }
.acc-count { display: block; font-size: 32px; font-weight: 700; }
.acc-label { font-size: 14px; color: var(--text-muted); }
.acc-item.correct .acc-count { color: #27ae60; }
.acc-item.wrong .acc-count { color: #e74c3c; }

/* 卷面分析 */
.class-tabs {
  display: flex;
  gap: var(--space-sm);
  margin-bottom: var(--space-lg);
}

.class-tab {
  padding: var(--space-sm) var(--space-lg);
  border: 1px solid var(--glass-border);
  background: var(--bg-white);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.3s ease;
}

.class-tab:hover { border-color: var(--primary); }
.class-tab.active { background: var(--primary); color: white; border-color: var(--primary); }

.class-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-md);
  margin-bottom: var(--space-xl);
}

.question-table-section { margin-bottom: var(--space-xl); }

.question-table {
  width: 100%;
  border-collapse: collapse;
}

.question-table th,
.question-table td {
  padding: var(--space-sm) var(--space-md);
  text-align: left;
  border-bottom: 1px solid var(--glass-border);
}

.question-table th {
  background: rgba(93, 156, 236, 0.1);
  font-weight: 600;
  color: var(--text-primary);
}

.question-table td { color: var(--text-secondary); }
.question-table td.correct { color: #27ae60; font-weight: 600; }
.question-table td.wrong { color: #e74c3c; font-weight: 600; }

.accuracy-cell { display: flex; align-items: center; gap: var(--space-sm); }
.accuracy-bar-wrapper { width: 80px; height: 8px; background: rgba(0,0,0,0.1); border-radius: 4px; overflow: hidden; }
.accuracy-bar-fill { height: 100%; border-radius: 4px; }
.accuracy-bar-fill.good { background: #27ae60; }
.accuracy-bar-fill.medium { background: #f39c12; }
.accuracy-bar-fill.poor { background: #e74c3c; }

.weak-points-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-md);
}

.weak-point-card {
  background: var(--bg-white);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  padding: var(--space-md);
}

.wp-header { display: flex; justify-content: space-between; margin-bottom: var(--space-sm); }
.wp-name { font-weight: 500; color: var(--text-primary); }
.wp-rate { font-weight: 600; }
.wp-rate.error { color: #e74c3c; }
.wp-progress { margin-bottom: var(--space-xs); }
.wp-bar { height: 8px; background: rgba(231, 76, 60, 0.2); border-radius: 4px; overflow: hidden; }
.wp-fill { height: 100%; background: #e74c3c; border-radius: 4px; }
.wp-count { font-size: 12px; color: var(--text-muted); }

/* 学生成绩 */
.student-filters {
  display: flex;
  gap: var(--space-md);
  margin-bottom: var(--space-lg);
}

.search-input {
  flex: 1;
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  font-size: 14px;
}

.sort-select {
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  font-size: 14px;
  background: var(--bg-white);
}

.student-table-wrapper {
  background: var(--bg-white);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  overflow: hidden;
  margin-bottom: var(--space-lg);
}

.student-table {
  width: 100%;
  border-collapse: collapse;
}

.student-table th,
.student-table td {
  padding: var(--space-md);
  text-align: left;
  border-bottom: 1px solid var(--glass-border);
}

.student-table th {
  background: rgba(93, 156, 236, 0.1);
  font-weight: 600;
  color: var(--text-primary);
}

.student-table td { color: var(--text-secondary); }

.rank-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  font-size: 12px;
  font-weight: 600;
  background: rgba(93, 156, 236, 0.1);
  color: var(--text-secondary);
}

.rank-badge.rank-1 { background: linear-gradient(135deg, #FFD700, #FFA500); color: white; }
.rank-badge.rank-2 { background: linear-gradient(135deg, #C0C0C0, #A8A8A8); color: white; }
.rank-badge.rank-3 { background: linear-gradient(135deg, #CD7F32, #B87333); color: white; }

.student-table td.score { font-weight: 600; }
.student-table td.score.excellent { color: #27ae60; }
.student-table td.score.pass { color: var(--text-primary); }
.student-table td.score.fail { color: #e74c3c; }

.btn-link {
  background: none;
  border: none;
  color: var(--primary);
  cursor: pointer;
  font-size: 14px;
}

.btn-link:hover { text-decoration: underline; }

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-md);
}

.pagination button {
  padding: var(--space-sm) var(--space-lg);
  border: 1px solid var(--glass-border);
  background: var(--bg-white);
  border-radius: var(--radius-md);
  cursor: pointer;
}

.pagination button:disabled { opacity: 0.5; cursor: not-allowed; }
.pagination button:hover:not(:disabled) { border-color: var(--primary); color: var(--primary); }

/* 弹窗 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: var(--bg-white);
  border-radius: var(--radius-lg);
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-lg);
  border-bottom: 1px solid var(--glass-border);
}

.modal-header h3 { margin: 0; color: var(--text-primary); }

.modal-close {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
}

.modal-close:hover { background: rgba(0, 0, 0, 0.05); }
.modal-close svg { width: 20px; height: 20px; }

.modal-body {
  padding: var(--space-lg);
  overflow-y: auto;
}

.student-summary {
  display: flex;
  justify-content: space-around;
  padding: var(--space-lg);
  background: rgba(93, 156, 236, 0.05);
  border-radius: var(--radius-md);
  margin-bottom: var(--space-lg);
}

.summary-item { text-align: center; }
.summary-label { display: block; font-size: 12px; color: var(--text-muted); margin-bottom: var(--space-xs); }
.summary-value { font-size: 24px; font-weight: 700; color: var(--primary); }
.summary-value.error { color: #e74c3c; }

.wrong-questions-section h4 {
  margin: 0 0 var(--space-md) 0;
  color: var(--text-primary);
}

.wrong-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.wrong-item {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-sm) var(--space-md);
  background: rgba(231, 76, 60, 0.08);
  border-radius: var(--radius-sm);
  border-left: 3px solid #e74c3c;
}

.wrong-no { font-weight: 600; color: #e74c3c; min-width: 60px; }
.wrong-topic { color: var(--text-secondary); }

.no-wrong {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-lg);
  background: rgba(39, 174, 96, 0.1);
  border-radius: var(--radius-md);
  color: #27ae60;
}

.no-wrong svg { width: 24px; height: 24px; }

/* 响应式 */
@media (max-width: 1200px) {
  .stats-cards { grid-template-columns: repeat(3, 1fr); }
  .single-topic-section { grid-template-columns: 1fr; }
}

@media (max-width: 768px) {
  .stats-cards { grid-template-columns: repeat(2, 1fr); }
  .class-stats { grid-template-columns: repeat(2, 1fr); }
  .weak-points-list { grid-template-columns: 1fr; }
  .test-meta { flex-direction: column; gap: var(--space-sm); }
}
</style>
