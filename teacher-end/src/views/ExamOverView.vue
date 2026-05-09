<template>
  <div class="exam-overview">
    <AppNavBar />
    <div class="page-container">
      <!-- 筛选条件 -->
      <section class="section filter-section">
        <FilterBar :filters="filterConfig" @change="handleFilterChange" />
      </section>

      <!-- 统计卡片 -->
      <section class="section stats-section">
        <div class="stats-grid">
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
              <span class="stat-value">{{ examStats.totalStudents }}</span>
              <span class="stat-label">考试人数</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon orange">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12,6 12,12 16,14"/>
              </svg>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ examStats.absentStudents }}</span>
              <span class="stat-label">缺考人数</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon green">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="23,6 13.5,15.5 8.5,10.5 1,18"/>
                <polyline points="17,6 23,6 23,12"/>
              </svg>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ examStats.excellentRate }}%</span>
              <span class="stat-label">优秀率</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon purple">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ examStats.passRate }}%</span>
              <span class="stat-label">及格率</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon red">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/>
                <line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ examStats.lowScoreRate }}%</span>
              <span class="stat-label">低分率</span>
            </div>
          </div>
        </div>
      </section>

      <!-- 图表区域 -->
      <section class="section charts-section">
        <div class="charts-grid">
          <!-- 班级/年级平均分对比 -->
          <div class="chart-card">
            <h3 class="chart-title">班级/年级平均分对比</h3>
            <div class="bar-chart">
              <div v-for="item in classAvgScores" :key="item.name" class="bar-item">
                <div class="bar-wrapper">
                  <div class="bar-fill" :style="{ height: (item.score / 100 * 100) + '%' }">
                    <span class="bar-value">{{ item.score }}</span>
                  </div>
                </div>
                <span class="bar-label">{{ item.name }}</span>
              </div>
            </div>
          </div>

          <!-- 分数段分布 -->
          <div class="chart-card">
            <h3 class="chart-title">分数段人数分布</h3>
            <div class="pie-chart">
              <div class="pie-segments">
                <div v-for="(segment, index) in scoreDistribution" :key="index" class="pie-segment" :style="{ '--percent': segment.percent + '%', '--color': segment.color }">
                </div>
              </div>
              <div class="pie-legend">
                <div v-for="(segment, index) in scoreDistribution" :key="index" class="legend-item">
                  <span class="legend-color" :style="{ background: segment.color }"></span>
                  <span class="legend-label">{{ segment.label }}</span>
                  <span class="legend-value">{{ segment.count }}人</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 成绩趋势 -->
          <div class="chart-card wide">
            <h3 class="chart-title">成绩趋势（与历次考试对比）</h3>
            <div class="line-chart">
              <div class="line-points">
                <div v-for="(point, index) in trendData" :key="index" class="line-point">
                  <div class="point-marker"></div>
                  <span class="point-value">{{ point.avgScore }}</span>
                  <span class="point-label">{{ point.examName }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 科目成绩表格 -->
      <section class="section table-section">
        <h3 class="section-title">按科目分类成绩</h3>
        <DataCard>
          <DataTable :columns="subjectColumns" :data="subjectScores" row-key="subject" />
        </DataCard>
      </section>

      <!-- 学生成绩排名 -->
      <section class="section ranking-section">
        <div class="section-header">
          <h3 class="section-title">学生成绩排名</h3>
          <div class="pagination">
            <button class="page-btn" :disabled="currentPage === 1" @click="currentPage--">上一页</button>
            <span class="page-info">{{ currentPage }} / {{ totalPages }}</span>
            <button class="page-btn" :disabled="currentPage === totalPages" @click="currentPage++">下一页</button>
          </div>
        </div>
        <DataCard>
          <DataTable :columns="rankingColumns" :data="paginatedStudents" row-key="rank">
            <template #cell-rank="{ value }">
              <span class="rank-badge" :class="getRankClass(value)">{{ value }}</span>
            </template>
            <template #cell-score="{ value }">
              <span class="score-badge" :class="getScoreClass(value)">{{ value }}</span>
            </template>
          </DataTable>
        </DataCard>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import AppNavBar from '../components/AppNavBar.vue'
import FilterBar from '../components/FilterBar.vue'
import DataCard from '../components/DataCard.vue'
import DataTable from '../components/DataTable.vue'
import { filterOptions } from '../services/api.js'

// 筛选配置
const filterConfig = [
  { key: 'exam', label: '考试场次', type: 'select', options: [
    { label: '第一周数学测验', value: 'exam1' },
    { label: '二月月考', value: 'exam2' },
    { label: '期中考试', value: 'exam3' }
  ], default: 'exam1' },
  { key: 'class', label: '班级', type: 'select', options: filterOptions.classes.map(c => ({ label: c, value: c })), default: '全部' },
  { key: 'subject', label: '科目', type: 'select', options: filterOptions.subjects.map(s => ({ label: s, value: s })), default: '数学' }
]

const handleFilterChange = (filters) => { console.log('Filters:', filters) }

// 统计卡片数据
const examStats = ref({
  totalStudents: 280,
  absentStudents: 5,
  excellentRate: 32,
  passRate: 88,
  lowScoreRate: 8
})

// 班级平均分
const classAvgScores = ref([
  { name: '高三(1)班', score: 85.6 },
  { name: '高三(2)班', score: 82.3 },
  { name: '高三(3)班', score: 79.8 },
  { name: '年级平均', score: 82.5 }
])

// 分数段分布
const scoreDistribution = ref([
  { label: '90-100分', count: 45, percent: 16, color: '#27ae60' },
  { label: '80-89分', count: 68, percent: 24, color: '#3498db' },
  { label: '70-79分', count: 85, percent: 30, color: '#f39c12' },
  { label: '60-69分', count: 50, percent: 18, color: '#e67e22' },
  { label: '60分以下', count: 32, percent: 12, color: '#e74c3c' }
])

// 趋势数据
const trendData = ref([
  { examName: '月考1', avgScore: 78.5 },
  { examName: '月考2', avgScore: 80.2 },
  { examName: '期中', avgScore: 82.1 },
  { examName: '周考1', avgScore: 79.8 },
  { examName: '周考2', avgScore: 82.5 }
])

// 科目成绩
const subjectColumns = [
  { key: 'subject', label: '科目' },
  { key: 'avgScore', label: '平均分' },
  { key: 'maxScore', label: '最高分' },
  { key: 'minScore', label: '最低分' },
  { key: 'excellentRate', label: '优秀率' },
  { key: 'passRate', label: '及格率' }
]

const subjectScores = ref([
  { subject: '数学', avgScore: 82.5, maxScore: 100, minScore: 58, excellentRate: '32%', passRate: '88%' },
  { subject: '语文', avgScore: 78.6, maxScore: 95, minScore: 62, excellentRate: '25%', passRate: '85%' },
  { subject: '英语', avgScore: 80.2, maxScore: 98, minScore: 55, excellentRate: '28%', passRate: '82%' },
  { subject: '物理', avgScore: 75.8, maxScore: 92, minScore: 48, excellentRate: '18%', passRate: '76%' },
  { subject: '化学', avgScore: 81.3, maxScore: 96, minScore: 60, excellentRate: '30%', passRate: '86%' }
])

// 学生排名
const rankingColumns = [
  { key: 'rank', label: '排名', width: '80px' },
  { key: 'name', label: '姓名' },
  { key: 'class', label: '班级' },
  { key: 'score', label: '分数' },
  { key: 'classRank', label: '班级排名' },
  { key: 'gradeRank', label: '年级排名' }
]

const allStudents = ref(Array.from({ length: 50 }, (_, i) => ({
  rank: i + 1,
  name: `学生${i + 1}`,
  class: `高三(${Math.floor(i / 8) + 1}班)`,
  score: Math.floor(Math.random() * 42) + 58,
  classRank: Math.floor(Math.random() * 50) + 1,
  gradeRank: i + 1
})))

const currentPage = ref(1)
const pageSize = 10
const totalPages = computed(() => Math.ceil(allStudents.value.length / pageSize))

const paginatedStudents = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return allStudents.value.slice(start, start + pageSize)
})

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
</script>

<style scoped>
.exam-overview { min-height: 100vh; }
.page-container { max-width: 1400px; margin: 0 auto; padding: var(--space-lg); }
.section { margin-bottom: var(--space-xl); }
.section-title { font-size: 18px; font-weight: 600; color: var(--text-primary); margin-bottom: var(--space-md); }
.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-md); }

/* 统计卡片 */
.stats-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: var(--space-md); }
.stat-card { background: var(--glass-bg); border-radius: var(--radius-lg); padding: var(--space-lg); display: flex; align-items: center; gap: var(--space-md); }
.stat-icon { width: 48px; height: 48px; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; }
.stat-icon svg { width: 24px; height: 24px; }
.stat-icon.blue { background: rgba(52, 152, 219, 0.15); color: #3498db; }
.stat-icon.orange { background: rgba(243, 156, 18, 0.15); color: #f39c12; }
.stat-icon.green { background: rgba(39, 174, 96, 0.15); color: #27ae60; }
.stat-icon.purple { background: rgba(155, 89, 182, 0.15); color: #9b59b6; }
.stat-icon.red { background: rgba(231, 76, 60, 0.15); color: #e74c3c; }
.stat-content { display: flex; flex-direction: column; }
.stat-value { font-size: 24px; font-weight: 700; color: var(--text-primary); }
.stat-label { font-size: 12px; color: var(--text-muted); }

/* 图表 */
.charts-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--space-lg); }
.chart-card { background: var(--glass-bg); border-radius: var(--radius-lg); padding: var(--space-lg); }
.chart-card.wide { grid-column: span 2; }
.chart-title { font-size: 16px; font-weight: 600; color: var(--text-primary); margin-bottom: var(--space-lg); }

/* 柱状图 */
.bar-chart { display: flex; justify-content: space-around; align-items: flex-end; height: 200px; }
.bar-item { display: flex; flex-direction: column; align-items: center; gap: var(--space-sm); }
.bar-wrapper { width: 40px; height: 160px; background: rgba(93, 156, 236, 0.1); border-radius: var(--radius-sm); display: flex; align-items: flex-end; }
.bar-fill { width: 100%; background: linear-gradient(180deg, var(--primary), var(--primary-light)); border-radius: var(--radius-sm); min-height: 20px; display: flex; align-items: flex-start; justify-content: center; }
.bar-value { font-size: 12px; font-weight: 600; color: white; padding-top: 4px; }
.bar-label { font-size: 12px; color: var(--text-muted); }

/* 饼图 */
.pie-chart { display: flex; align-items: center; gap: var(--space-xl); }
.pie-segments { width: 150px; height: 150px; border-radius: 50%; background: conic-gradient(#27ae60 0% 16%, #3498db 16% 40%, #f39c12 40% 70%, #e67e22 70% 88%, #e74c3c 88% 100%); }
.pie-legend { flex: 1; display: flex; flex-direction: column; gap: var(--space-sm); }
.legend-item { display: flex; align-items: center; gap: var(--space-sm); }
.legend-color { width: 12px; height: 12px; border-radius: 2px; }
.legend-label { flex: 1; font-size: 13px; color: var(--text-secondary); }
.legend-value { font-size: 13px; font-weight: 600; color: var(--text-primary); }

/* 折线图 */
.line-chart { padding: var(--space-lg) 0; }
.line-points { display: flex; justify-content: space-between; align-items: flex-end; height: 150px; border-bottom: 2px solid var(--glass-border); position: relative; }
.line-point { display: flex; flex-direction: column; align-items: center; position: relative; }
.point-marker { width: 12px; height: 12px; background: var(--primary); border-radius: 50%; position: absolute; bottom: -6px; }
.point-value { font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: var(--space-sm); }
.point-label { font-size: 11px; color: var(--text-muted); margin-top: var(--space-sm); }

/* 排名 */
.pagination { display: flex; align-items: center; gap: var(--space-md); }
.page-btn { padding: var(--space-xs) var(--space-md); border: 1px solid var(--glass-border); background: white; border-radius: var(--radius-sm); cursor: pointer; font-size: 13px; }
.page-btn:hover:not(:disabled) { border-color: var(--primary); color: var(--primary); }
.page-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.page-info { font-size: 13px; color: var(--text-muted); }

.rank-badge { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 50%; font-weight: 600; font-size: 12px; }
.rank-badge.rank-1 { background: linear-gradient(135deg, #FFD700, #FFA500); color: white; }
.rank-badge.rank-2 { background: linear-gradient(135deg, #C0C0C0, #A8A8A8); color: white; }
.rank-badge.rank-3 { background: linear-gradient(135deg, #CD7F32, #B87333); color: white; }
.score-badge { padding: 2px 8px; border-radius: var(--radius-sm); font-weight: 600; }
.score-badge.excellent { background: rgba(39, 174, 96, 0.1); color: #27ae60; }
.score-badge.pass { background: rgba(52, 152, 219, 0.1); color: #3498db; }
.score-badge.fail { background: rgba(231, 76, 60, 0.1); color: #e74c3c; }

@media (max-width: 1024px) { .stats-grid { grid-template-columns: repeat(3, 1fr); } }
@media (max-width: 768px) {
  .stats-grid { grid-template-columns: repeat(2, 1fr); }
  .charts-grid { grid-template-columns: 1fr; }
  .chart-card.wide { grid-column: span 1; }
  .pie-chart { flex-direction: column; }
}
</style>
