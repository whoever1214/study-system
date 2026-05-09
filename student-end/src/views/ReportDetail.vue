<template>
  <div class="page-container">
    <AppNavBar />
    <section v-if="reportDetail" class="section">
      <div class="detail-header">
        <div>
          <p class="breadcrumb">成绩报告 / {{ reportDetail.examName }}</p>
          <h1 class="page-title">报告详情</h1>
          <p class="text-secondary">{{ reportDetail.summary }}</p>
        </div>
        <StatusBadge :status="reportDetail.status" />
      </div>

      <div class="grid grid-3 mt-lg">
        <DataCard>
          <h2 class="section-title">成绩总览</h2>
          <p class="detail-title">{{ reportDetail.examName }}</p>
          <div class="score-row">
            <span class="score-value">{{ reportDetail.score }}</span>
            <span class="score-rank">{{ reportDetail.scoreRate }}</span>
          </div>
          <p class="meta-text">学科：{{ reportDetail.subject }}</p>
          <p class="meta-text">考试时间：{{ reportDetail.examTime }}</p>
        </DataCard>

        <DataCard>
          <h2 class="section-title">原始分详情</h2>
          <div class="detail-list">
            <div class="detail-item">
              <span class="detail-label">总分</span>
              <span class="detail-value">{{ reportDetail.originalScore.total }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">客观题得分</span>
              <span class="detail-value">{{ reportDetail.originalScore.objective }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">主观题得分</span>
              <span class="detail-value">{{ reportDetail.originalScore.subjective }}</span>
            </div>
          </div>
        </DataCard>

        <DataCard>
          <h2 class="section-title">后续动作</h2>
          <ul class="bullet-list">
            <li v-for="action in reportDetail.nextActions" :key="action">{{ action }}</li>
          </ul>
          <div class="detail-actions mt-lg">
            <button class="btn btn-secondary" type="button" @click="openQuestionAnalysis">试题解析</button>
            <button class="btn btn-primary" type="button" @click="openErrorBook">本次考试错题</button>
          </div>
        </DataCard>
      </div>

      <div class="grid grid-2 mt-lg">
        <DataCard>
          <h2 class="section-title">分析亮点</h2>
          <ul class="bullet-list">
            <li v-for="item in reportDetail.analysisHighlights" :key="item">{{ item }}</li>
          </ul>
        </DataCard>

        <DataCard>
          <h2 class="section-title">薄弱点</h2>
          <div class="tag-list">
            <span v-for="point in reportDetail.weakPoints" :key="point" class="weak-tag">{{ point }}</span>
          </div>
        </DataCard>
      </div>
    </section>

    <section v-else class="section">
      <DataCard>
        <h1 class="page-title">报告详情</h1>
        <p class="text-muted">未找到对应报告。</p>
      </DataCard>
    </section>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppNavBar from '../components/AppNavBar.vue'
import DataCard from '../components/DataCard.vue'
import StatusBadge from '../components/StatusBadge.vue'
import { fetchReportDetail } from '../services/api.js'

const route = useRoute()
const router = useRouter()
const reportDetail = ref(null)

const openQuestionAnalysis = () => {
  router.push(`/reports/${route.params.id}/analysis`)
}

const openErrorBook = () => {
  router.push({
    path: '/error-book',
    query: {
      subject: reportDetail.value?.subject || '全部',
      reportId: route.params.id
    }
  })
}

onMounted(async () => {
  reportDetail.value = await fetchReportDetail(route.params.id)
})
</script>

<style scoped>
.section {
  margin-top: var(--space-lg);
}

.detail-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-lg);
}

.breadcrumb {
  font-size: 13px;
  color: var(--text-muted);
  margin-bottom: var(--space-sm);
}

.detail-title {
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

.meta-text {
  font-size: 13px;
  color: var(--text-secondary);
  margin-top: var(--space-xs);
}

.detail-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.detail-item {
  display: flex;
  justify-content: space-between;
  gap: var(--space-md);
}

.detail-label {
  font-size: 13px;
  color: var(--text-secondary);
}

.detail-value {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.detail-actions {
  display: flex;
  gap: var(--space-sm);
}

.bullet-list {
  padding-left: 18px;
  color: var(--text-secondary);
  line-height: 1.8;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}

.weak-tag {
  display: inline-flex;
  align-items: center;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(93, 156, 236, 0.12);
  color: var(--primary);
  font-size: 13px;
  font-weight: 500;
}

@media (max-width: 768px) {
  .detail-header {
    flex-direction: column;
  }

  .detail-actions {
    flex-direction: column;
  }
}
</style>
