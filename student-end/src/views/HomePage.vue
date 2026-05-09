<template>
  <div class="student-home">
    <AppNavBar />
    <main class="page-container">
      <section class="section">
        <h1 class="page-title">学习首页</h1>
        <p class="text-secondary mb-md">围绕最近结果、学习任务和错题复盘组织学生端首页，帮助学生从结果回到行动。</p>
        <div class="grid grid-3">
          <DataCard class="home-card">
            <template #header>
              <div class="card-header-row">
                <h2 class="section-title">最近一次结果</h2>
                <StatusBadge v-if="homeSummary.latestReport" :status="homeSummary.latestReport.status" />
              </div>
            </template>
            <template v-if="homeSummary.latestReport">
              <p class="summary-title">{{ homeSummary.latestReport.examName }}</p>
              <div class="score-row">
                <span class="score-value">{{ homeSummary.latestReport.score }}</span>
                <span class="score-rank">{{ homeSummary.latestReport.scoreRate }}</span>
              </div>
              <p class="text-secondary">{{ homeSummary.latestReport.summary }}</p>
            </template>
            <p v-else class="text-muted">暂无最近结果。</p>
          </DataCard>

          <DataCard class="home-card">
            <h2 class="section-title">学习任务</h2>
            <div v-if="homeSummary.taskSummary.items.length" class="summary-list">
              <div v-for="item in homeSummary.taskSummary.items" :key="item.id" class="summary-item">
                <div class="summary-item-top">
                  <span class="summary-item-title">{{ item.title }}</span>
                  <StatusBadge :status="item.status" />
                </div>
                <p class="summary-item-meta">{{ item.category }} · {{ item.subject }}</p>
              </div>
              <p class="summary-footnote">当前共有 {{ homeSummary.taskSummary.total }} 项未完成或待处理任务。</p>
            </div>
            <p v-else class="text-muted">暂无需要处理的学习任务。</p>
          </DataCard>

          <DataCard class="home-card">
            <h2 class="section-title">错题复盘</h2>
            <template v-if="homeSummary.errorBookSummary.latestQuestion">
              <p class="summary-title">{{ homeSummary.errorBookSummary.latestQuestion.questionTitle }}</p>
              <p class="summary-item-meta">薄弱学科：{{ homeSummary.errorBookSummary.weakSubject }}</p>
              <p class="text-secondary">{{ homeSummary.errorBookSummary.latestQuestion.suggestion }}</p>
              <p class="summary-footnote">当前有 {{ homeSummary.errorBookSummary.pendingCount }} 道错题待复盘。</p>
            </template>
            <p v-else class="text-muted">暂无错题复盘内容。</p>
          </DataCard>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { onMounted, reactive } from 'vue'
import AppNavBar from '../components/AppNavBar.vue'
import DataCard from '../components/DataCard.vue'
import StatusBadge from '../components/StatusBadge.vue'
import { fetchHomeSummary } from '../services/api.js'

const homeSummary = reactive({
  latestReport: null,
  taskSummary: {
    total: 0,
    items: []
  },
  errorBookSummary: {
    pendingCount: 0,
    weakSubject: '暂无',
    latestQuestion: null
  }
})

onMounted(async () => {
  const summary = await fetchHomeSummary()
  homeSummary.latestReport = summary.latestReport
  homeSummary.taskSummary = summary.taskSummary
  homeSummary.errorBookSummary = summary.errorBookSummary
})
</script>

<style scoped>
.home-card {
  min-height: 260px;
}

.section {
  margin-top: var(--space-lg);
}

.card-header-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-md);
}

.summary-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: var(--space-sm);
}

.score-row {
  display: flex;
  align-items: baseline;
  gap: var(--space-md);
  margin-bottom: var(--space-md);
}

.score-value {
  font-size: 32px;
  font-weight: 700;
  color: var(--primary);
  line-height: 1;
}

.score-rank {
  font-size: 13px;
  color: var(--text-secondary);
}

.summary-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.summary-item {
  padding-bottom: var(--space-md);
  border-bottom: 1px solid rgba(255, 255, 255, 0.28);
}

.summary-item:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

.summary-item-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-md);
}

.summary-item-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.summary-item-meta {
  font-size: 13px;
  color: var(--text-secondary);
  margin-top: var(--space-xs);
}

.summary-footnote {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: var(--space-md);
}
</style>
