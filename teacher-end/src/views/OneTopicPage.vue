<template>
  <div class="one-topic-page">
    <AppNavBar />
    <div class="page-container">
      <!-- 筛选条件 -->
      <section class="section filter-section">
        <FilterBar :filters="filterConfig" @change="handleFilterChange" />
      </section>

      <!-- 题目详情卡片 -->
      <section class="section detail-section">
        <DataCard>
          <div class="topic-detail">
            <div class="detail-header">
              <span class="topic-no">第{{ currentTopic.no }}题</span>
              <span class="topic-type">{{ currentTopic.type }}</span>
              <span class="topic-full-score">满分: {{ currentTopic.fullScore }}分</span>
              <span class="topic-difficulty" :class="'difficulty-' + currentTopic.difficulty">{{ currentTopic.difficultyLabel }}</span>
            </div>
            <div class="detail-content">
              <div class="topic-stem">
                <h4>题目内容</h4>
                <p>已知函数f(x) = x³ - 3x + 2，求f(x)在区间[-1,2]上的最大值和最小值。</p>
              </div>
              <div class="topic-tags">
                <span class="tag">函数</span>
                <span class="tag">导数</span>
                <span class="tag">单调性</span>
              </div>
            </div>
          </div>
        </DataCard>
      </section>

      <!-- 正确率对比 -->
      <section class="section chart-section">
        <div class="chart-grid">
          <DataCard class="chart-card">
            <h3 class="chart-title">全班正确率</h3>
            <div class="donut-chart">
              <svg viewBox="0 0 100 100" class="donut">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#eee" stroke-width="12"/>
                <circle cx="50" cy="50" r="40" fill="none" stroke="#27ae60" stroke-width="12" stroke-dasharray="251.2" :stroke-dashoffset="251.2 * (1 - currentTopic.classAccuracy / 100)" transform="rotate(-90 50 50)"/>
              </svg>
              <div class="donut-center">
                <span class="donut-value">{{ currentTopic.classAccuracy }}%</span>
                <span class="donut-label">正确率</span>
              </div>
            </div>
          </DataCard>
          <DataCard class="chart-card">
            <h3 class="chart-title">年级正确率对比</h3>
            <div class="comparison-bars">
              <div class="compare-item">
                <span class="compare-label">本班</span>
                <div class="compare-bar">
                  <div class="compare-fill blue" :style="{ width: currentTopic.classAccuracy + '%' }"></div>
                </div>
                <span class="compare-value">{{ currentTopic.classAccuracy }}%</span>
              </div>
              <div class="compare-item">
                <span class="compare-label">年级</span>
                <div class="compare-bar">
                  <div class="compare-fill orange" :style="{ width: currentTopic.gradeAccuracy + '%' }"></div>
                </div>
                <span class="compare-value">{{ currentTopic.gradeAccuracy }}%</span>
              </div>
            </div>
          </DataCard>
        </div>
      </section>

      <!-- 知识点 -->
      <section class="section tags-section">
        <DataCard>
          <div class="knowledge-tags">
            <h4>知识点关联</h4>
            <div class="tags-list">
              <span class="knowledge-tag">函数单调性</span>
              <span class="knowledge-tag">导数应用</span>
              <span class="knowledge-tag">函数最值</span>
            </div>
          </div>
        </DataCard>
      </section>

      <!-- 答题情况表格 -->
      <section class="section table-section">
        <h3 class="section-title">学生作答情况</h3>
        <DataCard>
          <div class="table-filter">
            <button v-for="filter in answerFilters" :key="filter.value" class="filter-btn" :class="{ active: answerFilter === filter.value }" @click="answerFilter = filter.value">
              {{ filter.label }}
            </button>
          </div>
          <DataTable :columns="answerColumns" :data="filteredAnswers" row-key="name" />
        </DataCard>
      </section>

      <!-- 典型错解 -->
      <section class="section wrong-section">
        <DataCard>
          <div class="wrong-solutions">
            <h4>典型错解展示</h4>
            <div class="wrong-list">
              <div class="wrong-item">
                <div class="wrong-header">
                  <span class="student-name">学生A</span>
                  <span class="wrong-score">得分: 2/12</span>
                </div>
                <div class="wrong-answer">
                  <p>错误答案：最大值4，最小值0</p>
                  <p class="wrong-reason">错误原因：求导后令f'(x)=0得到x=±1，但未检查端点值，比较后漏掉f(2)=6</p>
                </div>
              </div>
              <div class="wrong-item">
                <div class="wrong-header">
                  <span class="student-name">学生B</span>
                  <span class="wrong-score">得分: 0/12</span>
                </div>
                <div class="wrong-answer">
                  <p>错误答案：未作答</p>
                  <p class="wrong-reason">错误原因：对导数求解最值方法掌握不牢，无从下手</p>
                </div>
              </div>
            </div>
          </div>
        </DataCard>
      </section>

      <!-- 正确答案解析 -->
      <section class="section answer-section">
        <DataCard>
          <div class="correct-answer">
            <h4>正确答案解析</h4>
            <div class="answer-content">
              <div class="correct-result">
                <span class="result-label">正确答案：</span>
                <span class="result-value">最大值6，最小值0</span>
              </div>
              <div class="solution-steps">
                <h5>解题步骤：</h5>
                <ol>
                  <li>求导：f'(x) = 3x² - 3 = 3(x² - 1)</li>
                  <li>令f'(x) = 0，得x = ±1</li>
                  <li>比较端点和极值点：f(-1) = 4, f(1) = 0, f(-1) = 4, f(2) = 6</li>
                  <li>所以最大值为6，最小值为0</li>
                </ol>
              </div>
            </div>
          </div>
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
  { key: 'topic', label: '按题目', type: 'select', options: [
    { label: '第1题', value: '1' },
    { label: '第2题', value: '2' },
    { label: '第3题', value: '3' },
    { label: '第4题', value: '4' },
    { label: '第5题', value: '5' }
  ], default: '1' },
  { key: 'knowledge', label: '按知识点', type: 'select', options: [
    { label: '函数单调性', value: 'func' },
    { label: '导数应用', value: 'derivative' },
    { label: '数列', value: 'sequence' }
  ], default: 'func' }
]

const handleFilterChange = (filters) => { console.log('Filters:', filters) }

// 当前题目
const currentTopic = ref({
  no: 3,
  type: '解答题',
  fullScore: 12,
  difficulty: 'medium',
  difficultyLabel: '中等',
  classAccuracy: 68,
  gradeAccuracy: 72
})

// 答题筛选
const answerFilters = [
  { label: '全部', value: 'all' },
  { label: '正确', value: 'correct' },
  { label: '错误', value: 'wrong' },
  { label: '未作答', value: 'none' }
]
const answerFilter = ref('all')

// 答题表格
const answerColumns = [
  { key: 'name', label: '学生姓名' },
  { key: 'answer', label: '答案' },
  { key: 'score', label: '得分' },
  { key: 'time', label: '答题时间' },
  { key: 'status', label: '状态' }
]

const allAnswers = ref([
  { name: '张三', answer: '最大值6，最小值0', score: '12/12', time: '5分23秒', status: '正确' },
  { name: '李四', answer: '最大值4，最小值0', score: '2/12', time: '3分12秒', status: '错误' },
  { name: '王五', answer: '最大值6，最小值-1', score: '8/12', time: '4分45秒', status: '错误' },
  { name: '赵六', answer: '最大值6，最小值0', score: '12/12', time: '6分01秒', status: '正确' },
  { name: '钱七', answer: '', score: '0/12', time: '-', status: '未作答' },
  { name: '孙八', answer: '最大值4，最小值-2', score: '3/12', time: '2分30秒', status: '错误' }
])

const filteredAnswers = computed(() => {
  if (answerFilter.value === 'all') return allAnswers.value
  if (answerFilter.value === 'correct') return allAnswers.value.filter(a => a.status === '正确')
  if (answerFilter.value === 'wrong') return allAnswers.value.filter(a => a.status === '错误')
  if (answerFilter.value === 'none') return allAnswers.value.filter(a => a.status === '未作答')
  return allAnswers.value
})
</script>

<style scoped>
.one-topic-page { min-height: 100vh; }
.page-container { max-width: 1200px; margin: 0 auto; padding: var(--space-lg); }
.section { margin-bottom: var(--space-xl); }
.section-title { font-size: 18px; font-weight: 600; color: var(--text-primary); margin-bottom: var(--space-md); }

/* 题目详情 */
.topic-detail { padding: var(--space-md); }
.detail-header { display: flex; align-items: center; gap: var(--space-md); margin-bottom: var(--space-lg); }
.topic-no { font-size: 20px; font-weight: 700; color: var(--primary); }
.topic-type { padding: 4px 12px; background: rgba(93, 156, 236, 0.1); color: var(--primary); border-radius: var(--radius-sm); font-size: 13px; }
.topic-full-score { color: var(--text-secondary); font-size: 14px; }
.topic-difficulty { padding: 4px 12px; border-radius: var(--radius-sm); font-size: 12px; font-weight: 500; }
.difficulty-easy { background: rgba(39, 174, 96, 0.1); color: #27ae60; }
.difficulty-medium { background: rgba(243, 156, 18, 0.1); color: #f39c12; }
.difficulty-hard { background: rgba(231, 76, 60, 0.1); color: #e74c3c; }

.detail-content { display: flex; justify-content: space-between; align-items: flex-start; }
.topic-stem h4 { font-size: 14px; color: var(--text-muted); margin-bottom: var(--space-sm); }
.topic-stem p { font-size: 15px; color: var(--text-primary); line-height: 1.8; }
.topic-tags { display: flex; gap: var(--space-sm); }
.tag { padding: 4px 10px; background: rgba(93, 156, 236, 0.1); color: var(--primary); border-radius: 12px; font-size: 12px; }

/* 图表 */
.chart-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--space-lg); }
.chart-card { padding: var(--space-lg); }
.chart-title { font-size: 15px; font-weight: 600; color: var(--text-primary); margin-bottom: var(--space-lg); }

.donut-chart { position: relative; width: 150px; height: 150px; margin: 0 auto; }
.donut { width: 100%; height: 100%; }
.donut-center { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); text-align: center; }
.donut-value { display: block; font-size: 24px; font-weight: 700; color: #27ae60; }
.donut-label { font-size: 12px; color: var(--text-muted); }

.comparison-bars { display: flex; flex-direction: column; gap: var(--space-lg); }
.compare-item { display: flex; align-items: center; gap: var(--space-md); }
.compare-label { width: 50px; font-size: 13px; color: var(--text-secondary); }
.compare-bar { flex: 1; height: 20px; background: rgba(0,0,0,0.05); border-radius: var(--radius-sm); overflow: hidden; }
.compare-fill { height: 100%; border-radius: var(--radius-sm); }
.compare-fill.blue { background: var(--primary); }
.compare-fill.orange { background: #f39c12; }
.compare-value { width: 40px; text-align: right; font-weight: 600; font-size: 13px; color: var(--text-primary); }

/* 知识点 */
.knowledge-tags h4 { font-size: 15px; font-weight: 600; color: var(--text-primary); margin-bottom: var(--space-md); }
.tags-list { display: flex; gap: var(--space-sm); flex-wrap: wrap; }
.knowledge-tag { padding: 6px 14px; background: rgba(93, 156, 236, 0.1); color: var(--primary); border-radius: var(--radius-md); font-size: 13px; }

/* 表格筛选 */
.table-filter { display: flex; gap: var(--space-sm); margin-bottom: var(--space-md); }
.filter-btn { padding: 6px 14px; border: 1px solid var(--glass-border); background: white; border-radius: var(--radius-sm); font-size: 13px; cursor: pointer; transition: all 0.2s; }
.filter-btn:hover { border-color: var(--primary); color: var(--primary); }
.filter-btn.active { background: var(--primary); border-color: var(--primary); color: white; }

/* 典型错解 */
.wrong-solutions h4 { font-size: 15px; font-weight: 600; color: var(--text-primary); margin-bottom: var(--space-lg); }
.wrong-list { display: flex; flex-direction: column; gap: var(--space-md); }
.wrong-item { padding: var(--space-md); background: rgba(231, 76, 60, 0.05); border-radius: var(--radius-md); border-left: 3px solid #e74c3c; }
.wrong-header { display: flex; justify-content: space-between; margin-bottom: var(--space-sm); }
.student-name { font-weight: 600; color: var(--text-primary); }
.wrong-score { color: #e74c3c; font-size: 13px; }
.wrong-answer p { font-size: 13px; color: var(--text-secondary); margin-bottom: var(--space-xs); }
.wrong-reason { font-size: 12px; color: var(--text-muted); font-style: italic; }

/* 正确答案 */
.correct-answer h4 { font-size: 15px; font-weight: 600; color: var(--text-primary); margin-bottom: var(--space-lg); }
.correct-result { padding: var(--space-md); background: rgba(39, 174, 96, 0.1); border-radius: var(--radius-md); margin-bottom: var(--space-lg); }
.result-label { color: var(--text-secondary); }
.result-value { font-weight: 600; color: #27ae60; margin-left: var(--space-sm); }
.solution-steps h5 { font-size: 14px; color: var(--text-muted); margin-bottom: var(--space-sm); }
.solution-steps ol { padding-left: var(--space-lg); }
.solution-steps li { font-size: 13px; color: var(--text-secondary); margin-bottom: var(--space-xs); line-height: 1.6; }

@media (max-width: 768px) { .chart-grid { grid-template-columns: 1fr; } .detail-content { flex-direction: column; } }
</style>
