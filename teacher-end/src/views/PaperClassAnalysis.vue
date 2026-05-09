<template>
  <div class="paper-class-analysis">
    <AppNavBar />
    <div class="page-container">
      <!-- 筛选条件 -->
      <section class="section filter-section">
        <FilterBar :filters="filterConfig" @change="handleFilterChange" />
      </section>

      <!-- 班级切换 -->
      <section class="section class-tabs">
        <div class="tabs">
          <button v-for="cls in classes" :key="cls.id" class="tab-btn" :class="{ active: activeClass === cls.id }" @click="activeClass = cls.id">
            {{ cls.name }}
          </button>
        </div>
      </section>

      <!-- 统计卡片 -->
      <section class="section stats-section">
        <div class="stats-grid">
          <div class="stat-card">
            <span class="stat-label">平均分</span>
            <span class="stat-value blue">{{ currentStats.avgScore }}</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">最高分</span>
            <span class="stat-value green">{{ currentStats.maxScore }}</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">最低分</span>
            <span class="stat-value red">{{ currentStats.minScore }}</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">优秀率</span>
            <span class="stat-value purple">{{ currentStats.excellentRate }}%</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">及格率</span>
            <span class="stat-value orange">{{ currentStats.passRate }}%</span>
          </div>
        </div>
      </section>

      <!-- 班级对比 -->
      <section class="section comparison-section">
        <h3 class="section-title">班级成绩对比</h3>
        <DataCard>
          <div class="comparison-chart">
            <div v-for="cls in classComparison" :key="cls.id" class="compare-row">
              <span class="class-name">{{ cls.name }}</span>
              <div class="compare-bar">
                <div class="bar-fill" :class="cls.isCurrent ? 'current' : ''" :style="{ width: cls.avgScore + '%' }"></div>
              </div>
              <span class="score-value">{{ cls.avgScore }}</span>
            </div>
          </div>
        </DataCard>
      </section>

      <!-- 题目逐题对比 -->
      <section class="section questions-section">
        <h3 class="section-title">逐题得分率对比</h3>
        <DataCard>
          <div class="questions-table">
            <div class="table-header">
              <span class="col-1">题号</span>
              <span class="col-2">题型</span>
              <span class="col-3">知识点</span>
              <span class="col-4">本班得分率</span>
              <span class="col-5">年级得分率</span>
              <span class="col-6">差距</span>
            </div>
            <div v-for="q in questionComparison" :key="q.no" class="table-row">
              <span class="col-1">{{ q.no }}</span>
              <span class="col-2">{{ q.type }}</span>
              <span class="col-3">{{ q.topic }}</span>
              <span class="col-4">
                <div class="rate-bar">
                  <div class="rate-fill" :style="{ width: q.classRate + '%' }"></div>
                  <span>{{ q.classRate }}%</span>
                </div>
              </span>
              <span class="col-5">
                <div class="rate-bar">
                  <div class="rate-fill grade" :style="{ width: q.gradeRate + '%' }"></div>
                  <span>{{ q.gradeRate }}%</span>
                </div>
              </span>
              <span class="col-6" :class="q.diff > 0 ? 'positive' : q.diff < 0 ? 'negative' : ''">
                {{ q.diff > 0 ? '+' : '' }}{{ q.diff }}%
              </span>
            </div>
          </div>
        </DataCard>
      </section>

      <!-- 热力图 -->
      <section class="section heatmap-section">
        <h3 class="section-title">班级差距热力图</h3>
        <DataCard>
          <div class="heatmap">
            <div class="heatmap-header">
              <span></span>
              <span v-for="cls in classes" :key="cls.id">{{ cls.name }}</span>
            </div>
            <div v-for="row in heatmapData" :key="row.topic" class="heatmap-row">
              <span class="topic-name">{{ row.topic }}</span>
              <span v-for="(value, idx) in row.values" :key="idx" class="heatmap-cell" :style="{ background: getHeatmapColor(value) }">
                {{ value > 0 ? '+' : '' }}{{ value }}%
              </span>
            </div>
          </div>
          <div class="heatmap-legend">
            <span class="legend-label">低于年级</span>
            <div class="legend-gradient"></div>
            <span class="legend-label">高于年级</span>
          </div>
        </DataCard>
      </section>

      <!-- 薄弱知识点雷达图 -->
      <section class="section radar-section">
        <h3 class="section-title">薄弱知识点雷达图</h3>
        <DataCard>
          <div class="radar-chart">
            <div class="radar-labels">
              <span v-for="(point, index) in weakPoints" :key="index" class="radar-label">{{ point.name }}</span>
            </div>
            <div class="radar-bars">
              <div v-for="(point, index) in weakPoints" :key="index" class="radar-bar">
                <div class="bar-fill" :style="{ height: point.errorRate + '%' }"></div>
                <span class="bar-value">{{ point.errorRate }}%</span>
              </div>
            </div>
          </div>
        </DataCard>
      </section>

      <!-- 导出按钮 -->
      <section class="section export-section">
        <button class="btn btn-primary">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          导出报告
        </button>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import AppNavBar from '../components/AppNavBar.vue'
import FilterBar from '../components/FilterBar.vue'
import DataCard from '../components/DataCard.vue'
import { filterOptions } from '../services/api.js'

// 筛选
const filterConfig = [
  { key: 'exam', label: '考试', type: 'select', options: [{ label: '第一周数学测验', value: 'exam1' }], default: 'exam1' }
]
const handleFilterChange = (f) => {}

// 班级
const classes = ref([
  { id: 1, name: '高三(1)班' },
  { id: 2, name: '高三(2)班' },
  { id: 3, name: '高三(3)班' }
])
const activeClass = ref(1)

// 当前班级统计
const classStats = {
  1: { avgScore: 85.6, maxScore: 98, minScore: 65, excellentRate: 35, passRate: 92 },
  2: { avgScore: 82.3, maxScore: 95, minScore: 58, excellentRate: 28, passRate: 86 },
  3: { avgScore: 79.8, maxScore: 92, minScore: 55, excellentRate: 22, passRate: 80 }
}
const currentStats = computed(() => classStats[activeClass.value])

// 班级对比
const classComparison = computed(() => [
  { id: 1, name: '高三(1)班', avgScore: 85.6, isCurrent: activeClass.value === 1 },
  { id: 2, name: '高三(2)班', avgScore: 82.3, isCurrent: activeClass.value === 2 },
  { id: 3, name: '高三(3)班', avgScore: 79.8, isCurrent: activeClass.value === 3 },
  { id: 4, name: '年级平均', avgScore: 82.5, isCurrent: false }
])

// 题目对比
const questionComparison = ref([
  { no: 1, type: '选择题', topic: '集合运算', classRate: 92, gradeRate: 90, diff: 2 },
  { no: 2, type: '填空题', topic: '函数图像', classRate: 78, gradeRate: 82, diff: -4 },
  { no: 3, type: '解答题', topic: '导数计算', classRate: 65, gradeRate: 72, diff: -7 },
  { no: 4, type: '选择题', topic: '三角函数', classRate: 88, gradeRate: 85, diff: 3 },
  { no: 5, type: '填空题', topic: '数列通项', classRate: 72, gradeRate: 75, diff: -3 },
  { no: 6, type: '解答题', topic: '不等式', classRate: 58, gradeRate: 65, diff: -7 }
])

// 热力图
const heatmapData = ref([
  { topic: '函数单调性', values: [5, -3, -8] },
  { topic: '导数应用', values: [-7, -2, -10] },
  { topic: '数列', values: [-3, 2, -5] },
  { topic: '不等式', values: [-7, -4, -8] },
  { topic: '立体几何', values: [8, 3, -2] }
])

const getHeatmapColor = (value) => {
  if (value > 5) return 'rgba(39, 174, 96, 0.7)'
  if (value > 0) return 'rgba(39, 174, 96, 0.4)'
  if (value > -5) return 'rgba(231, 76, 60, 0.4)'
  return 'rgba(231, 76, 60, 0.7)'
}

// 薄弱知识点
const weakPoints = ref([
  { name: '导数应用', errorRate: 36 },
  { name: '不等式', errorRate: 30 },
  { name: '数列', errorRate: 24 },
  { name: '函数图像', errorRate: 22 },
  { name: '立体几何', errorRate: 18 }
])
</script>

<style scoped>
.paper-class-analysis { min-height: 100vh; }
.page-container { max-width: 1200px; margin: 0 auto; padding: var(--space-lg); }
.section { margin-bottom: var(--space-xl); }
.section-title { font-size: 18px; font-weight: 600; color: var(--text-primary); margin-bottom: var(--space-md); }

/* 班级切换 */
.tabs { display: flex; gap: var(--space-sm); background: var(--glass-bg); padding: var(--space-xs); border-radius: var(--radius-lg); width: fit-content; }
.tab-btn { padding: var(--space-sm) var(--space-lg); border: none; background: transparent; border-radius: var(--radius-md); cursor: pointer; font-size: 14px; color: var(--text-secondary); transition: all 0.2s; }
.tab-btn:hover { color: var(--primary); }
.tab-btn.active { background: var(--primary); color: white; }

/* 统计 */
.stats-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: var(--space-md); }
.stat-card { background: var(--glass-bg); border-radius: var(--radius-lg); padding: var(--space-lg); text-align: center; }
.stat-label { display: block; font-size: 13px; color: var(--text-muted); margin-bottom: var(--space-xs); }
.stat-value { font-size: 28px; font-weight: 700; }
.stat-value.blue { color: var(--primary); }
.stat-value.green { color: #27ae60; }
.stat-value.red { color: #e74c3c; }
.stat-value.purple { color: #9b59b6; }
.stat-value.orange { color: #f39c12; }

/* 对比图 */
.comparison-chart { display: flex; flex-direction: column; gap: var(--space-md); }
.compare-row { display: flex; align-items: center; gap: var(--space-md); }
.class-name { width: 100px; font-size: 14px; color: var(--text-secondary); }
.compare-bar { flex: 1; height: 24px; background: rgba(0,0,0,0.05); border-radius: var(--radius-sm); overflow: hidden; }
.bar-fill { height: 100%; background: #95a5a6; border-radius: var(--radius-sm); transition: width 0.3s; }
.bar-fill.current { background: var(--primary); }
.score-value { width: 50px; text-align: right; font-weight: 600; font-size: 14px; color: var(--text-primary); }

/* 题目对比表 */
.questions-table { overflow-x: auto; }
.table-header, .table-row { display: flex; align-items: center; padding: var(--space-sm) var(--space-md); }
.table-header { background: rgba(93, 156, 236, 0.1); border-radius: var(--radius-md) var(--radius-md) 0 0; font-weight: 600; font-size: 13px; }
.table-row { border-bottom: 1px solid var(--glass-border); font-size: 13px; }
.col-1 { width: 60px; }
.col-2 { width: 80px; }
.col-3 { flex: 1; }
.col-4, .col-5 { width: 140px; }
.col-6 { width: 60px; text-align: center; font-weight: 600; }
.rate-bar { display: flex; align-items: center; gap: var(--space-sm); }
.rate-bar .rate-fill { height: 8px; background: var(--primary); border-radius: 4px; min-width: 20px; }
.rate-bar .rate-fill.grade { background: #95a5a6; }
.positive { color: #27ae60; }
.negative { color: #e74c3c; }

/* 热力图 */
.heatmap { overflow-x: auto; }
.heatmap-header, .heatmap-row { display: flex; align-items: center; padding: var(--space-xs) var(--space-sm); }
.heatmap-header span { width: 100px; font-size: 12px; font-weight: 600; color: var(--text-muted); }
.heatmap-row .topic-name { width: 100px; font-size: 12px; color: var(--text-secondary); }
.heatmap-cell { width: 100px; height: 36px; display: flex; align-items: center; justify-content: center; font-size: 11px; color: white; font-weight: 500; }
.heatmap-legend { display: flex; align-items: center; justify-content: center; gap: var(--space-sm); margin-top: var(--space-md); }
.legend-label { font-size: 12px; color: var(--text-muted); }
.legend-gradient { width: 100px; height: 8px; background: linear-gradient(to right, rgba(231, 76, 60, 0.7), rgba(231, 76, 60, 0.4), rgba(255,255,255), rgba(39, 174, 96, 0.4), rgba(39, 174, 96, 0.7)); border-radius: 4px; }

/* 雷达图替代 */
.radar-chart { display: flex; gap: var(--space-xl); padding: var(--space-lg); }
.radar-labels { display: flex; flex-direction: column; justify-content: space-around; }
.radar-label { font-size: 13px; color: var(--text-secondary); min-width: 80px; }
.radar-bars { flex: 1; display: flex; justify-content: space-around; align-items: flex-end; height: 150px; border-bottom: 2px solid var(--glass-border); }
.radar-bar { display: flex; flex-direction: column; align-items: center; gap: var(--space-xs); }
.radar-bar .bar-fill { width: 40px; background: linear-gradient(to top, var(--primary), var(--primary-light)); border-radius: var(--radius-sm) var(--radius-sm) 0 0; }
.radar-bar .bar-value { font-size: 12px; font-weight: 600; color: var(--primary); }

/* 导出 */
.export-section { display: flex; justify-content: flex-end; }
.btn svg { width: 16px; height: 16px; }

@media (max-width: 768px) { .stats-grid { grid-template-columns: repeat(3, 1fr); } }
</style>
