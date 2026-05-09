<template>
  <div class="page-container">
    <AppNavBar />
    <section class="section">
      <h1 class="page-title">成绩报告</h1>
      <p class="text-secondary">成绩报告页面现在已经接入学生端 service 层，后续可以继续扩展报告详情、原始分和试题解析联动。</p>

      <div class="filter-bar glass-card mt-lg">
        <div class="filter-item">
          <label class="filter-label">学年</label>
          <select class="select" v-model="selectedAcademicYear">
            <option v-for="year in filterOptions.academicYears" :key="year" :value="year">{{ year }}</option>
          </select>
        </div>
        <div class="filter-item">
          <label class="filter-label">学科</label>
          <select class="select" v-model="selectedSubject" @change="loadReports">
            <option v-for="subject in filterOptions.subjects" :key="subject" :value="subject">{{ subject }}</option>
          </select>
        </div>
      </div>

      <div class="report-grid mt-lg">
        <DataCard
          v-for="report in reportList"
          :key="report.id"
          clickable
          class="report-card"
        >
          <template #header>
            <div class="card-header-row">
              <h3 class="card-title">{{ report.examName }}</h3>
              <StatusBadge :status="report.status" />
            </div>
          </template>

          <div class="report-meta">
            <span class="meta-tag">{{ report.subject }}</span>
            <span class="meta-text">考试时间：{{ report.examTime }}</span>
          </div>

          <div class="report-score">
            <div class="score-value">{{ report.score }}</div>
            <div class="score-detail">{{ report.scoreRate }}</div>
          </div>

          <p class="report-summary">{{ report.summary }}</p>

          <template #footer>
            <div class="report-actions">
              <button class="btn btn-primary" type="button" @click="openReportDetail(report.id)">查看报告</button>
              <button class="btn btn-secondary" type="button">试题解析</button>
            </div>
          </template>
        </DataCard>
      </div>

      <div v-if="!isLoading && reportList.length === 0" class="empty-state glass-card mt-lg">
        <p class="text-muted">暂无符合条件的成绩报告。</p>
      </div>
    </section>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppNavBar from '../components/AppNavBar.vue'
import DataCard from '../components/DataCard.vue'
import StatusBadge from '../components/StatusBadge.vue'
import { fetchReportFilters, fetchReportList } from '../services/api.js'

const router = useRouter()
const filterOptions = ref({
  academicYears: [],
  subjects: []
})
const selectedAcademicYear = ref('')
const selectedSubject = ref('全部')
const reportList = ref([])
const isLoading = ref(false)

const loadReports = async () => {
  isLoading.value = true
  const result = await fetchReportList({
    academicYear: selectedAcademicYear.value,
    subject: selectedSubject.value
  })
  reportList.value = result.list
  isLoading.value = false
}

const openReportDetail = (reportId) => {
  router.push(`/reports/${reportId}`)
}

onMounted(async () => {
  filterOptions.value = await fetchReportFilters()
  selectedAcademicYear.value = filterOptions.value.academicYears[0] || ''
  selectedSubject.value = '全部'
  await loadReports()
})
</script>

<style scoped>
.section {
  margin-top: var(--space-lg);
}

.filter-bar {
  display: flex;
  gap: var(--space-lg);
  padding: var(--space-lg);
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  min-width: 180px;
}

.filter-label {
  font-size: 13px;
  color: var(--text-secondary);
}

.report-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: var(--space-lg);
}

.report-card {
  height: 100%;
}

.card-header-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-md);
}

.report-meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
  margin-bottom: var(--space-md);
}

.meta-tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(93, 156, 236, 0.12);
  color: var(--primary);
  font-size: 12px;
  font-weight: 500;
}

.meta-text {
  font-size: 13px;
  color: var(--text-secondary);
}

.report-score {
  margin-bottom: var(--space-md);
}

.score-value {
  font-size: 30px;
  font-weight: 700;
  color: var(--primary);
  line-height: 1.1;
}

.score-detail {
  font-size: 13px;
  color: var(--text-secondary);
  margin-top: var(--space-xs);
}

.report-summary {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.7;
  flex: 1;
}

.report-actions {
  display: flex;
  gap: var(--space-sm);
}

.report-actions .btn {
  flex: 1;
}

.empty-state {
  padding: var(--space-xl);
  text-align: center;
}

@media (max-width: 768px) {
  .filter-bar {
    flex-direction: column;
  }

  .report-actions {
    flex-direction: column;
  }
}
</style>
