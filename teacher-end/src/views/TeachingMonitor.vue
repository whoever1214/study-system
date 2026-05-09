<template>
  <div class="teaching-monitor">
    <!-- 顶部导航 -->
    <AppNavBar />

    <div class="page-container">
      <!-- 模块1: 筛选器 + 按钮 -->
      <section class="section module-1">
        <FilterBar :filters="filterConfig" @change="handleFilterChange" />
        
        <div class="action-buttons">
          <div class="button-group">
            <button class="btn btn-primary" @click="openPracticeDetail">
              练习
              <span class="btn-sub">查看明细</span>
            </button>
            <button class="btn btn-primary" @click="openPracticeMonthly">
              练习
              <span class="btn-sub">月度情况</span>
            </button>
          </div>
          <div class="button-group">
            <button class="btn btn-primary" @click="openSchoolPaperDetail">
              校本卷
              <span class="btn-sub">查看明细</span>
            </button>
          </div>
        </div>
      </section>

      <!-- 模块2: 班级活跃指数 -->
      <section class="section module-2">
        <h2 class="section-title">班级活跃指数</h2>
        <DataCard>
          <DataTable 
             :columns="activityColumns" 
             :data="activityData"
             row-key="class"
          >
            <template #cell-rank="{ value }">
              <span class="rank-cell" :class="getRankClass(value)">{{ value }}</span>
            </template>
            <template #cell-completion="{ value }">
              <div class="completion-cell">
                <div class="completion-bar">
                  <div class="completion-fill" :style="{ width: value + '%' }"></div>
                </div>
                <span class="completion-text">{{ value }}%</span>
              </div>
            </template>
          </DataTable>
        </DataCard>
      </section>
    </div>

    <!-- 练习 查看明细 抽屉 -->
    <Teleport to="body">
      <div v-show="showPracticeDetail" class="drawer-overlay" @click.self="closePracticeDetail">
        <div class="drawer">
          <div class="drawer-header">
            <div class="drawer-header-left">
              <button v-if="practiceSelectedId" class="back-btn" @click="practiceSelectedId = null">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="15,18 9,12 15,6"/>
                </svg>
              </button>
              <h3 class="drawer-title">{{ practiceSelectedId ? '练习详情' : '选择练习' }}</h3>
            </div>
            <button class="drawer-close" @click="closePracticeDetail">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
          <div class="drawer-body">
            <!-- 练习列表 -->
            <div v-if="!practiceSelectedId" class="practice-list" v-memo="[practiceSelectedId, practiceList.length]">
              <div 
                v-for="item in practiceList" 
                :key="item.id" 
                class="practice-item"
                @click="selectPractice(item)"
              >
                <div class="practice-item-header">
                  <span class="practice-name">{{ item.name }}</span>
                  <span class="practice-completion" :class="getCompletionClass(item.completion)">{{ item.completion }}%</span>
                </div>
                <div class="practice-item-info">
                  <span class="info-tag">{{ item.publishTime }}</span>
                  <span class="info-tag">提交 {{ item.submitCount }}/{{ item.totalCount }}人</span>
                </div>
              </div>
            </div>

            <!-- 练习详情 -->
            <div v-else-if="currentPracticeDetail" class="practice-detail" v-memo="[practiceSelectedId]">
              <!-- 顶部信息 -->
              <div class="info-cards">
                <div class="info-card">
                  <span class="info-label">名称</span>
                  <span class="info-value">{{ currentPracticeDetail.name }}</span>
                </div>
                <div class="info-card">
                  <span class="info-label">发布时间</span>
                  <span class="info-value">{{ currentPracticeDetail.publishTime }}</span>
                </div>
                <div class="info-card">
                  <span class="info-label">提交人数</span>
                  <span class="info-value">{{ currentPracticeDetail.submitCount }}/{{ currentPracticeDetail.totalCount }}人</span>
                </div>
                <div class="info-card">
                  <span class="info-label">完成度</span>
                  <span class="info-value highlight">{{ currentPracticeDetail.completion }}%</span>
                </div>
              </div>

              <!-- 班级总体情况 -->
              <div class="detail-section">
                <h4 class="section-subtitle">班级总体情况</h4>
                <div class="stats-grid">
                  <div class="stat-item">
                    <span class="stat-value">{{ currentPracticeDetail.classStats.total }}</span>
                    <span class="stat-label">总人数</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-value">{{ currentPracticeDetail.classStats.avgScore }}</span>
                    <span class="stat-label">平均分</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-value">{{ currentPracticeDetail.classStats.maxScore }}</span>
                    <span class="stat-label">最高分</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-value">{{ currentPracticeDetail.classStats.minScore }}</span>
                    <span class="stat-label">最低分</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-value highlight-green">{{ currentPracticeDetail.classStats.excellentRate }}%</span>
                    <span class="stat-label">优秀率</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-value highlight-blue">{{ currentPracticeDetail.classStats.passRate }}%</span>
                    <span class="stat-label">及格率</span>
                  </div>
                </div>
              </div>

              <!-- 薄弱知识点 -->
              <div class="detail-section">
                <h4 class="section-subtitle">薄弱知识点</h4>
                <div class="weak-points">
                  <div v-for="(point, index) in currentPracticeDetail.weakPoints" :key="index" class="weak-point-item">
                    <span class="point-name">{{ point.name }}</span>
                    <div class="point-progress">
                      <div class="point-bar">
                        <div class="point-fill" :style="{ width: point.errorRate + '%' }"></div>
                      </div>
                      <span class="point-rate error">{{ point.errorRate }}%</span>
                    </div>
                    <span class="point-count">{{ point.wrongCount }}人错误</span>
                  </div>
                </div>
              </div>

              <!-- 各题正答率 -->
              <div class="detail-section">
                <h4 class="section-subtitle">各题正答率</h4>
                <div class="questions-table">
                  <div class="table-header">
                    <span class="col-1">题号</span>
                    <span class="col-2">题型</span>
                    <span class="col-3">知识点</span>
                    <span class="col-4">正答率</span>
                  </div>
                  <div v-for="q in currentPracticeDetail.questions" :key="q.no" class="table-row">
                    <span class="col-1">{{ q.no }}</span>
                    <span class="col-2">{{ q.type }}</span>
                    <span class="col-3">{{ q.topic }}</span>
                    <span class="col-4">
                      <div class="accuracy-cell">
                        <div class="accuracy-bar">
                          <div class="accuracy-fill" :style="{ width: q.accuracy + '%' }" :class="getAccuracyClass(q.accuracy)"></div>
                        </div>
                        <span class="accuracy-text" :class="getAccuracyClass(q.accuracy)">{{ q.accuracy }}%</span>
                      </div>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div v-else class="practice-detail-loading">
              <p>{{ practiceDetailLoading ? '详情加载中...' : '练习详情加载失败' }}</p>
            </div>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- 练习 月度情况 抽屉 -->
    <Teleport to="body">
      <div v-show="showPracticeMonthly" class="drawer-overlay" @click.self="closePracticeMonthly">
        <div class="drawer">
          <div class="drawer-header">
            <h3 class="drawer-title">练习月度情况</h3>
            <button class="drawer-close" @click="closePracticeMonthly">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
          <div class="drawer-body">
            <!-- 切换视图 -->
            <div class="view-toggle">
              <button 
                class="toggle-btn" 
                :class="{ active: monthlyView === 'table' }"
                @click="monthlyView = 'table'"
              >表格</button>
              <button 
                class="toggle-btn" 
                :class="{ active: monthlyView === 'chart' }"
                @click="monthlyView = 'chart'"
              >图表</button>
            </div>

            <!-- 表格视图 -->
            <div v-if="monthlyView === 'table'" class="monthly-table" v-memo="[monthlyView, practiceMonthlySummary.totalCount]">
              <div class="table-header">
                <span class="col-1">月份</span>
                <span class="col-2">练习次数</span>
                <span class="col-3">参与率</span>
                <span class="col-4">平均分</span>
              </div>
              <div v-for="item in practiceMonthlyItems" :key="item.month" class="table-row">
                <span class="col-1">{{ item.month }}</span>
                <span class="col-2">{{ item.count }}</span>
                <span class="col-3">
                  <div class="rate-cell">
                    <div class="rate-bar">
                      <div class="rate-fill" :style="{ width: item.participation + '%' }"></div>
                    </div>
                    <span class="rate-text">{{ item.participation }}%</span>
                  </div>
                </span>
                <span class="col-4 score-cell">{{ item.avgScore }}</span>
              </div>
            </div>

            <!-- 图表视图 -->
            <div v-if="monthlyView === 'chart'" class="monthly-chart" v-memo="[monthlyView, practiceMonthlySummary.totalCount]">
              <div class="chart-bars">
                <div v-for="item in practiceMonthlyItems" :key="item.month" class="chart-bar-item">
                  <div class="bar-wrapper">
                    <div class="bar-fill" :style="{ height: (item.count / 15 * 100) + '%' }">
                      <span class="bar-value">{{ item.count }}</span>
                    </div>
                  </div>
                  <span class="bar-label">{{ item.month }}</span>
                </div>
              </div>
              <div class="chart-legend">
                <span class="legend-item">练习次数</span>
              </div>
            </div>

            <!-- 统计摘要 -->
            <div class="detail-section">
              <h4 class="section-subtitle">本学期统计</h4>
              <div class="stats-grid">
                <div class="stat-item">
                  <span class="stat-value">{{ practiceMonthlySummary.totalCount }}</span>
                  <span class="stat-label">总练习次数</span>
                </div>
                <div class="stat-item">
                  <span class="stat-value">{{ practiceMonthlySummary.avgParticipation }}%</span>
                  <span class="stat-label">平均参与率</span>
                </div>
                <div class="stat-item">
                  <span class="stat-value">{{ practiceMonthlySummary.avgScore }}</span>
                  <span class="stat-label">平均分</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- 校本卷 查看明细 抽屉 -->
    <Teleport to="body">
      <div v-show="showSchoolPaperDetail" class="drawer-overlay" @click.self="closeSchoolPaperDetail">
        <div class="drawer">
          <div class="drawer-header">
            <div class="drawer-header-left">
              <button v-if="schoolPaperSelectedId" class="back-btn" @click="schoolPaperSelectedId = null">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="15,18 9,12 15,6"/>
                </svg>
              </button>
              <h3 class="drawer-title">{{ schoolPaperSelectedId ? '校本卷详情' : '选择校本卷' }}</h3>
            </div>
            <button class="drawer-close" @click="closeSchoolPaperDetail">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
          <div class="drawer-body">
            <!-- 校本卷列表 -->
            <div v-if="!schoolPaperSelectedId" class="practice-list" v-memo="[schoolPaperSelectedId, schoolPaperList.length]">
              <div 
                v-for="item in schoolPaperList" 
                :key="item.id" 
                class="practice-item"
                @click="selectSchoolPaper(item)"
              >
                <div class="practice-item-header">
                  <span class="practice-name">{{ item.name }}</span>
                  <span class="practice-completion" :class="getCompletionClass(item.completion)">{{ item.completion }}%</span>
                </div>
                <div class="practice-item-info">
                  <span class="info-tag">{{ item.publishTime }}</span>
                  <span class="info-tag">提交 {{ item.submitCount }}/{{ item.totalCount }}人</span>
                </div>
              </div>
            </div>

            <!-- 校本卷详情 -->
            <div v-else-if="currentSchoolPaperDetail" class="practice-detail" v-memo="[schoolPaperSelectedId]">
              <!-- 顶部信息 -->
              <div class="info-cards">
                <div class="info-card">
                  <span class="info-label">名称</span>
                  <span class="info-value">{{ currentSchoolPaperDetail.name }}</span>
                </div>
                <div class="info-card">
                  <span class="info-label">发布时间</span>
                  <span class="info-value">{{ currentSchoolPaperDetail.publishTime }}</span>
                </div>
                <div class="info-card">
                  <span class="info-label">提交人数</span>
                  <span class="info-value">{{ currentSchoolPaperDetail.submitCount }}/{{ currentSchoolPaperDetail.totalCount }}人</span>
                </div>
                <div class="info-card">
                  <span class="info-label">完成度</span>
                  <span class="info-value highlight">{{ currentSchoolPaperDetail.completion }}%</span>
                </div>
              </div>

              <!-- 班级总体情况 -->
              <div class="detail-section">
                <h4 class="section-subtitle">班级总体情况</h4>
                <div class="stats-grid">
                  <div class="stat-item">
                    <span class="stat-value">{{ currentSchoolPaperDetail.classStats.total }}</span>
                    <span class="stat-label">总人数</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-value">{{ currentSchoolPaperDetail.classStats.avgScore }}</span>
                    <span class="stat-label">平均分</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-value">{{ currentSchoolPaperDetail.classStats.maxScore }}</span>
                    <span class="stat-label">最高分</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-value">{{ currentSchoolPaperDetail.classStats.minScore }}</span>
                    <span class="stat-label">最低分</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-value highlight-green">{{ currentSchoolPaperDetail.classStats.excellentRate }}%</span>
                    <span class="stat-label">优秀率</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-value highlight-blue">{{ currentSchoolPaperDetail.classStats.passRate }}%</span>
                    <span class="stat-label">及格率</span>
                  </div>
                </div>
              </div>

              <!-- 薄弱知识点 -->
              <div class="detail-section">
                <h4 class="section-subtitle">薄弱知识点</h4>
                <div class="weak-points">
                  <div v-for="(point, index) in currentSchoolPaperDetail.weakPoints" :key="index" class="weak-point-item">
                    <span class="point-name">{{ point.name }}</span>
                    <div class="point-progress">
                      <div class="point-bar">
                        <div class="point-fill" :style="{ width: point.errorRate + '%' }"></div>
                      </div>
                      <span class="point-rate error">{{ point.errorRate }}%</span>
                    </div>
                    <span class="point-count">{{ point.wrongCount }}人错误</span>
                  </div>
                </div>
              </div>

              <!-- 各题正答率 -->
              <div class="detail-section">
                <h4 class="section-subtitle">各题正答率</h4>
                <div class="questions-table">
                  <div class="table-header">
                    <span class="col-1">题号</span>
                    <span class="col-2">题型</span>
                    <span class="col-3">知识点</span>
                    <span class="col-4">正答率</span>
                  </div>
                  <div v-for="q in currentSchoolPaperDetail.questions" :key="q.no" class="table-row">
                    <span class="col-1">{{ q.no }}</span>
                    <span class="col-2">{{ q.type }}</span>
                    <span class="col-3">{{ q.topic }}</span>
                    <span class="col-4">
                      <div class="accuracy-cell">
                        <div class="accuracy-bar">
                          <div class="accuracy-fill" :style="{ width: q.accuracy + '%' }" :class="getAccuracyClass(q.accuracy)"></div>
                        </div>
                        <span class="accuracy-text" :class="getAccuracyClass(q.accuracy)">{{ q.accuracy }}%</span>
                      </div>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div v-else class="practice-detail-loading">
              <p>{{ schoolPaperDetailLoading ? '详情加载中...' : '校本卷详情加载失败' }}</p>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import AppNavBar from '../components/AppNavBar.vue'
import FilterBar from '../components/FilterBar.vue'
import DataCard from '../components/DataCard.vue'
import DataTable from '../components/DataTable.vue'
import {
  fetchExamFilters,
  fetchClassActivity,
  fetchPracticeList,
  fetchPracticeDetail,
  fetchPracticeMonthly,
  fetchSchoolPaperList,
  fetchSchoolPaperDetail,
} from '../services/api.js'

const activityData = ref([])

// 抽屉状态
const showPracticeDetail = ref(false)
const showPracticeMonthly = ref(false)
const showSchoolPaperDetail = ref(false)

// 选中状态
const practiceSelectedId = ref(null)
const schoolPaperSelectedId = ref(null)
const currentPracticeDetail = ref(null)
const currentSchoolPaperDetail = ref(null)
const practiceDetailLoading = ref(false)
const schoolPaperDetailLoading = ref(false)

// 月度情况视图切换
const monthlyView = ref('table')

// 列表数据
const practiceList = ref([])
const schoolPaperList = ref([])
const practiceMonthly = ref(null)

// 过滤配置
const filterConfig = ref([])

const practiceMonthlyItems = computed(() => practiceMonthly.value?.data || [])

const practiceMonthlySummary = computed(() => {
  const monthlyData = practiceMonthlyItems.value

  if (monthlyData.length === 0) {
    return {
      totalCount: 0,
      avgParticipation: 0,
      avgScore: '0.0'
    }
  }

  const totalCount = monthlyData.reduce((sum, item) => sum + item.count, 0)
  const totalParticipation = monthlyData.reduce((sum, item) => sum + item.participation, 0)
  const totalScore = monthlyData.reduce((sum, item) => sum + item.avgScore, 0)

  return {
    totalCount,
    avgParticipation: Math.round(totalParticipation / monthlyData.length),
    avgScore: (totalScore / monthlyData.length).toFixed(1)
  }
})

const activityColumns = [
  { key: 'rank', label: '名次', width: '80px' },
  { key: 'class', label: '班级' },
  { key: 'onlineCount', label: '网阅次数' },
  { key: 'handCount', label: '手阅次数' },
  { key: 'practiceCount', label: '练习次数' },
  { key: 'completion', label: '练习完成率' }
]

const handleFilterChange = (filters) => {
  console.log('Filters changed:', filters)
}

const getRankClass = (rank) => {
  if (rank === 1) return 'rank-1'
  if (rank === 2) return 'rank-2'
  if (rank === 3) return 'rank-3'
  return ''
}

const getAccuracyClass = (accuracy) => {
  if (accuracy >= 80) return 'good'
  if (accuracy >= 60) return 'medium'
  return 'poor'
}

const getCompletionClass = (completion) => {
  if (completion >= 90) return 'high'
  if (completion >= 70) return 'medium'
  return 'low'
}

const selectPractice = async (item) => {
  practiceSelectedId.value = item.id
  practiceDetailLoading.value = true
  currentPracticeDetail.value = null
  try {
    currentPracticeDetail.value = await fetchPracticeDetail(item.id)
  } catch (error) {
    console.error('Failed to load practice detail', error)
  } finally {
    practiceDetailLoading.value = false
  }
}

const selectSchoolPaper = async (item) => {
  schoolPaperSelectedId.value = item.id
  schoolPaperDetailLoading.value = true
  currentSchoolPaperDetail.value = null
  try {
    currentSchoolPaperDetail.value = await fetchSchoolPaperDetail(item.id)
  } catch (error) {
    console.error('Failed to load school paper detail', error)
  } finally {
    schoolPaperDetailLoading.value = false
  }
}

const openPracticeDetail = () => {
  practiceSelectedId.value = null
  currentPracticeDetail.value = null
  showPracticeDetail.value = true
}
const closePracticeDetail = () => {
  showPracticeDetail.value = false
  practiceSelectedId.value = null
  currentPracticeDetail.value = null
}
const openPracticeMonthly = () => {
  monthlyView.value = 'table'
  showPracticeMonthly.value = true
}
const closePracticeMonthly = () => { showPracticeMonthly.value = false }
const openSchoolPaperDetail = () => {
  schoolPaperSelectedId.value = null
  currentSchoolPaperDetail.value = null
  showSchoolPaperDetail.value = true
}
const closeSchoolPaperDetail = () => {
  showSchoolPaperDetail.value = false
  schoolPaperSelectedId.value = null
  currentSchoolPaperDetail.value = null
}

onMounted(async () => {
  try {
    // 班级活跃
    activityData.value = await fetchClassActivity()

    // 练习列表 & 校本卷列表
    practiceList.value = await fetchPracticeList()
    schoolPaperList.value = await fetchSchoolPaperList()

    // 月度统计
    practiceMonthly.value = await fetchPracticeMonthly()

    // 筛选配置
    const filters = await fetchExamFilters()
    filterConfig.value = [
      {
        key: 'academicYear',
        label: '学年',
        type: 'select',
        options: filters.academicYears.map(y => ({ label: y, value: y })),
        default: '2025-2026'
      },
      {
        key: 'grade',
        label: '年级',
        type: 'select',
        options: filters.grades.map(g => ({ label: g, value: g })),
        default: '高三'
      },
      {
        key: 'subject',
        label: '学科',
        type: 'select',
        options: filters.subjects.map(s => ({ label: s, value: s })),
        default: '数学'
      }
    ]
  } catch (e) {
    console.error('Failed to load teaching monitor data', e)
  }
})
</script>

<style scoped>
.teaching-monitor {
  min-height: 100vh;
}

.page-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: var(--space-lg);
}

.section {
  margin-bottom: var(--space-xl);
}

.module-1 {
  background: var(--glass-bg);
  backdrop-filter: blur(12px);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
}

.action-buttons {
  display: flex;
  gap: var(--space-lg);
  margin-top: var(--space-md);
}

.button-group {
  display: flex;
  gap: var(--space-sm);
}

.btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: var(--space-md) var(--space-lg);
  cursor: pointer;
}

.btn-sub {
  font-size: 11px;
  font-weight: 400;
  opacity: 0.8;
  margin-top: 2px;
}

.rank-cell {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  font-weight: 600;
  font-size: 13px;
}

.rank-1 {
  background: linear-gradient(135deg, #FFD700, #FFA500);
  color: white;
}

.rank-2 {
  background: linear-gradient(135deg, #C0C0C0, #A8A8A8);
  color: white;
}

.rank-3 {
  background: linear-gradient(135deg, #CD7F32, #B87333);
  color: white;
}

.completion-cell {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.completion-bar {
  flex: 1;
  height: 8px;
  background: rgba(93, 156, 236, 0.2);
  border-radius: 4px;
  overflow: hidden;
}

.completion-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--primary), var(--primary-light));
  border-radius: 4px;
}

.completion-text {
  font-size: 13px;
  color: var(--text-secondary);
  min-width: 40px;
}

/* 抽屉样式 */
.drawer-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  justify-content: flex-end;
  backdrop-filter: blur(4px);
}

.drawer {
  width: 100%;
  max-width: 600px;
  height: 100%;
  background: var(--bg-white);
  display: flex;
  flex-direction: column;
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from { transform: translateX(100%); }
  to { transform: translateX(0); }
}

.drawer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-lg);
  border-bottom: 1px solid var(--glass-border);
  flex-shrink: 0;
}

.drawer-header-left {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.back-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  transition: all 0.3s ease;
}

.back-btn:hover {
  background: rgba(93, 156, 236, 0.1);
  color: var(--primary);
}

.back-btn svg {
  width: 20px;
  height: 20px;
}

.drawer-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.drawer-close {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  transition: all 0.3s ease;
}

.drawer-close:hover {
  background: rgba(0, 0, 0, 0.05);
  color: var(--text-primary);
}

.drawer-close svg {
  width: 20px;
  height: 20px;
}

.drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-lg);
}

/* 练习/校本卷列表 */
.practice-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.practice-item {
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  padding: var(--space-md);
  cursor: pointer;
  transition: all 0.3s ease;
}

.practice-item:hover {
  border-color: var(--primary);
  box-shadow: 0 4px 12px rgba(93, 156, 236, 0.15);
}

.practice-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-sm);
}

.practice-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.practice-completion {
  font-size: 14px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: var(--radius-sm);
}

.practice-completion.high {
  background: rgba(39, 174, 96, 0.1);
  color: #27ae60;
}

.practice-completion.medium {
  background: rgba(243, 156, 18, 0.1);
  color: #f39c12;
}

.practice-completion.low {
  background: rgba(231, 76, 60, 0.1);
  color: #e74c3c;
}

.practice-item-info {
  display: flex;
  gap: var(--space-md);
}

.info-tag {
  font-size: 12px;
  color: var(--text-muted);
}

/* 信息卡片 */
.info-cards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-md);
  margin-bottom: var(--space-xl);
}

.info-card {
  background: var(--glass-bg);
  border-radius: var(--radius-md);
  padding: var(--space-md);
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.info-label {
  font-size: 12px;
  color: var(--text-muted);
}

.info-value {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.info-value.highlight {
  color: var(--primary);
}

/* 详情区块 */
.detail-section {
  margin-bottom: var(--space-xl);
}

.section-subtitle {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 var(--space-md) 0;
  padding-bottom: var(--space-sm);
  border-bottom: 1px solid var(--glass-border);
}

/* 统计数据网格 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-md);
}

.stat-item {
  background: var(--glass-bg);
  border-radius: var(--radius-md);
  padding: var(--space-md);
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
}

.stat-value.highlight-green {
  color: #27ae60;
}

.stat-value.highlight-blue {
  color: var(--primary);
}

.stat-label {
  font-size: 12px;
  color: var(--text-muted);
}

/* 薄弱知识点 */
.weak-points {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.weak-point-item {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-sm) var(--space-md);
  background: rgba(231, 76, 60, 0.08);
  border-radius: var(--radius-sm);
  border-left: 3px solid #e74c3c;
}

.point-name {
  min-width: 100px;
  font-size: 14px;
  color: var(--text-primary);
}

.point-progress {
  flex: 1;
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.point-bar {
  flex: 1;
  height: 8px;
  background: rgba(231, 76, 60, 0.2);
  border-radius: 4px;
  overflow: hidden;
}

.point-fill {
  height: 100%;
  background: #e74c3c;
  border-radius: 4px;
}

.point-rate {
  font-size: 14px;
  font-weight: 600;
  min-width: 40px;
}

.point-rate.error {
  color: #e74c3c;
}

.point-count {
  font-size: 12px;
  color: var(--text-muted);
  min-width: 80px;
  text-align: right;
}

/* 题目正答率表格 */
.questions-table {
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.table-header {
  display: flex;
  background: rgba(93, 156, 236, 0.1);
  padding: var(--space-sm) var(--space-md);
  font-weight: 600;
  font-size: 13px;
  color: var(--text-primary);
}

.table-row {
  display: flex;
  padding: var(--space-sm) var(--space-md);
  border-top: 1px solid var(--glass-border);
  font-size: 13px;
  color: var(--text-secondary);
}

.col-1 { width: 60px; }
.col-2 { width: 80px; }
.col-3 { flex: 1; }
.col-4 { width: 140px; }

.accuracy-cell {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.accuracy-bar {
  flex: 1;
  height: 8px;
  background: rgba(0, 0, 0, 0.1);
  border-radius: 4px;
  overflow: hidden;
}

.accuracy-fill {
  height: 100%;
  border-radius: 4px;
}

.accuracy-fill.good { background: #27ae60; }
.accuracy-fill.medium { background: #f39c12; }
.accuracy-fill.poor { background: #e74c3c; }

.accuracy-text {
  font-size: 12px;
  font-weight: 600;
  min-width: 35px;
}

.accuracy-text.good { color: #27ae60; }
.accuracy-text.medium { color: #f39c12; }
.accuracy-text.poor { color: #e74c3c; }

/* 月度情况视图切换 */
.view-toggle {
  display: flex;
  gap: var(--space-sm);
  margin-bottom: var(--space-lg);
}

.toggle-btn {
  padding: var(--space-sm) var(--space-lg);
  border: 1px solid var(--glass-border);
  background: transparent;
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-size: 14px;
  color: var(--text-secondary);
  transition: all 0.3s ease;
}

.toggle-btn:hover {
  border-color: var(--primary);
  color: var(--primary);
}

.toggle-btn.active {
  background: var(--primary);
  border-color: var(--primary);
  color: white;
}

/* 月度表格 */
.monthly-table .table-header {
  background: rgba(93, 156, 236, 0.1);
}

.rate-cell {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.rate-bar {
  flex: 1;
  height: 8px;
  background: rgba(93, 156, 236, 0.2);
  border-radius: 4px;
  overflow: hidden;
}

.rate-fill {
  height: 100%;
  background: var(--primary);
  border-radius: 4px;
}

.rate-text {
  font-size: 12px;
  color: var(--text-secondary);
  min-width: 35px;
}

.score-cell {
  font-weight: 600;
  color: var(--text-primary);
}

/* 月度图表 */
.monthly-chart {
  padding: var(--space-lg) 0;
}

.chart-bars {
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  height: 200px;
  border-bottom: 1px solid var(--glass-border);
  padding-bottom: var(--space-md);
}

.chart-bar-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-sm);
}

.bar-wrapper {
  width: 40px;
  height: 160px;
  background: rgba(93, 156, 236, 0.1);
  border-radius: var(--radius-sm);
  display: flex;
  align-items: flex-end;
}

.bar-fill {
  width: 100%;
  background: linear-gradient(180deg, var(--primary), var(--primary-light));
  border-radius: var(--radius-sm);
  min-height: 20px;
  display: flex;
  align-items: flex-start;
  justify-content: center;
}

.bar-value {
  font-size: 12px;
  font-weight: 600;
  color: white;
  padding-top: 4px;
}

.bar-label {
  font-size: 12px;
  color: var(--text-secondary);
}

.chart-legend {
  display: flex;
  justify-content: center;
  gap: var(--space-lg);
  margin-top: var(--space-md);
}

.legend-item {
  font-size: 12px;
  color: var(--text-muted);
}

/* 响应式 */
@media (max-width: 768px) {
  .info-cards {
    grid-template-columns: 1fr;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .questions-table {
    overflow-x: auto;
  }
  
  .drawer {
    max-width: 100%;
  }
}
</style>
