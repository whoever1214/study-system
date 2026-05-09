<template>
  <div class="page-container">
    <AppNavBar />
    <section class="section">
      <h1 class="page-title">错题本</h1>
      <p class="text-secondary">错题本页面延续学生端统一的 service 层模式，用轻量筛选与卡片列表承接个人错题复盘。</p>

      <div v-if="feedbackMessage" class="feedback-banner glass-card mt-lg">
        <p class="feedback-text">{{ feedbackMessage }}</p>
      </div>

      <div v-if="reportContext" class="context-banner glass-card mt-lg">
        <div>
          <p class="context-label">当前来自报告</p>
          <p class="context-title">{{ reportContext.sourceName }}</p>
        </div>
        <div class="context-actions">
          <span class="context-tag">已按 {{ reportContext.subject }} 精确筛选</span>
          <button class="btn btn-secondary" type="button" @click="openReportDetail">返回报告详情</button>
        </div>
      </div>

      <div class="filter-bar glass-card mt-lg">
        <div class="filter-item">
          <label class="filter-label">学科</label>
          <select class="select" v-model="selectedSubject" @change="loadQuestions">
            <option v-for="subject in filterOptions.subjects" :key="subject" :value="subject">{{ subject }}</option>
          </select>
        </div>
        <div class="filter-item">
          <label class="filter-label">来源</label>
          <select class="select" v-model="selectedSourceType" @change="loadQuestions">
            <option v-for="source in filterOptions.sources" :key="source" :value="source">{{ source }}</option>
          </select>
        </div>
      </div>

      <div class="question-grid mt-lg">
        <DataCard
          v-for="question in questionList"
          :key="question.id"
          clickable
          class="question-card"
        >
          <template #header>
            <div class="card-header-row">
              <h3 class="card-title">{{ question.questionTitle }}</h3>
              <StatusBadge :status="question.masteryStatus" />
            </div>
          </template>

          <div class="question-meta">
            <span class="meta-tag">{{ question.subject }}</span>
            <span class="meta-tag subtle">{{ question.sourceType }}</span>
            <span class="meta-text">来源：{{ question.sourceName }}</span>
          </div>

          <div class="knowledge-block">
            <span class="knowledge-label">知识点</span>
            <span class="knowledge-value">{{ question.knowledgePoint }}</span>
          </div>

          <p class="question-suggestion">{{ question.suggestion }}</p>

          <template #footer>
            <div class="question-footer">
              <span class="time-text">最近错题时间：{{ question.wrongTime }}</span>
              <div class="question-actions">
                <button class="btn btn-secondary" type="button" @click="openQuestionAnalysis(question)">查看解析</button>
                <button class="btn btn-primary" type="button" @click="retryQuestion(question)">再练一次</button>
              </div>
            </div>
          </template>
        </DataCard>
      </div>

      <div v-if="!isLoading && questionList.length === 0" class="empty-state glass-card mt-lg">
        <template v-if="hasReportContext">
          <p class="empty-title">当前报告暂无可复盘错题</p>
          <p class="text-muted">可以返回报告详情继续查看试题解析，或调整筛选条件查看更多错题。</p>
          <div class="empty-actions mt-lg">
            <button class="btn btn-secondary" type="button" @click="openReportDetail">返回报告详情</button>
          </div>
        </template>
        <template v-else>
          <p class="text-muted">暂无符合条件的错题。</p>
        </template>
      </div>
    </section>

    <div v-show="showRetryModal" class="modal-overlay" @click="closeRetryModal">
      <div class="modal-card glass-card" @click.stop>
        <div class="modal-header">
          <div>
            <p class="modal-label">再练一次</p>
            <h2 class="section-title">{{ activeQuestion?.questionTitle || '正在准备错题内容' }}</h2>
          </div>
          <button class="close-btn" type="button" @click="closeRetryModal">×</button>
        </div>

        <div class="modal-content">
          <p v-if="retryDetailLoading" class="text-muted">正在准备再练内容...</p>
          <p class="modal-text">系统已为你准备针对这道错题的再练流程，建议先阅读解析，再进行针对训练。</p>
          <div class="support-actions">
            <button class="btn btn-secondary" type="button" @click="closeRetryModal">稍后再练</button>
            <button class="btn btn-primary" type="button" @click="confirmRetry" :disabled="retryDetailLoading || !activeQuestion">开始再练</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppNavBar from '../components/AppNavBar.vue'
import DataCard from '../components/DataCard.vue'
import StatusBadge from '../components/StatusBadge.vue'
import { fetchErrorBookFilters, fetchErrorQuestionDetail, fetchErrorQuestionList, retryErrorQuestion } from '../services/api.js'

const route = useRoute()
const router = useRouter()
const filterOptions = ref({
  subjects: [],
  sources: []
})
const selectedSubject = ref('全部')
const selectedSourceType = ref('全部')
const questionList = ref([])
const isLoading = ref(false)
const feedbackMessage = ref('')
const showRetryModal = ref(false)
const activeQuestion = ref(null)
const retryDetailLoading = ref(false)
const questionDetailCache = ref({})

const hasReportContext = computed(() => Boolean(route.query.reportId))

const reportContext = computed(() => {
  if (!route.query.reportId || questionList.value.length === 0) return null
  const first = questionList.value[0]
  return {
    reportId: route.query.reportId,
    sourceName: first.sourceName,
    subject: first.subject
  }
})

const openReportDetail = () => {
  if (!route.query.reportId) return
  router.push(`/reports/${route.query.reportId}`)
}

const openQuestionAnalysis = (question) => {
  if (!question.reportId || !question.questionId) return
  router.push({
    path: `/reports/${question.reportId}/analysis`,
    query: {
      questionId: question.questionId,
      from: 'error-book'
    }
  })
}

const retryQuestion = async (question) => {
  showRetryModal.value = true
  retryDetailLoading.value = true

  if (questionDetailCache.value[question.id]) {
    activeQuestion.value = questionDetailCache.value[question.id]
    retryDetailLoading.value = false
    return
  }

  activeQuestion.value = question
  const detail = await fetchErrorQuestionDetail(question.id)
  questionDetailCache.value = {
    ...questionDetailCache.value,
    [question.id]: detail
  }
  activeQuestion.value = detail
  retryDetailLoading.value = false
}

const closeRetryModal = () => {
  showRetryModal.value = false
}

const confirmRetry = async () => {
  if (!activeQuestion.value) return
  const result = await retryErrorQuestion(activeQuestion.value.id)
  feedbackMessage.value = result.message
  router.push(`/error-book/${activeQuestion.value.id}/retry`)
}

const loadQuestions = async () => {
  isLoading.value = true
  const result = await fetchErrorQuestionList({
    reportId: route.query.reportId,
    subject: selectedSubject.value,
    sourceType: selectedSourceType.value
  })
  questionList.value = result.list
  isLoading.value = false
}

onMounted(async () => {
  filterOptions.value = await fetchErrorBookFilters()
  selectedSubject.value = route.query.subject || '全部'
  selectedSourceType.value = '全部'
  await loadQuestions()
})
</script>

<style scoped>
.section {
  margin-top: var(--space-lg);
}

.feedback-banner {
  padding: var(--space-md) var(--space-lg);
}

.feedback-text {
  font-size: 14px;
  color: var(--primary-dark);
  font-weight: 500;
}

.context-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-lg);
  padding: var(--space-lg);
}

.context-label {
  font-size: 12px;
  color: var(--text-muted);
  margin-bottom: var(--space-xs);
}

.context-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.context-actions {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.context-tag {
  display: inline-flex;
  align-items: center;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(93, 156, 236, 0.12);
  color: var(--primary);
  font-size: 13px;
  font-weight: 500;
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

.question-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: var(--space-lg);
}

.question-card {
  height: 100%;
}

.card-header-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-md);
}

.question-meta {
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

.meta-tag.subtle {
  background: rgba(255, 255, 255, 0.65);
  color: var(--text-secondary);
}

.meta-text {
  font-size: 13px;
  color: var(--text-secondary);
}

.knowledge-block {
  margin-bottom: var(--space-md);
}

.knowledge-label {
  display: block;
  font-size: 12px;
  color: var(--text-muted);
  margin-bottom: var(--space-xs);
}

.knowledge-value {
  font-size: 14px;
  color: var(--text-primary);
  font-weight: 500;
}

.question-suggestion {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.7;
  flex: 1;
}

.question-footer {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.time-text {
  font-size: 12px;
  color: var(--text-muted);
}

.question-actions {
  display: flex;
  gap: var(--space-sm);
}

.question-actions .btn {
  flex: 1;
}

.empty-state {
  padding: var(--space-xl);
  text-align: center;
}

.empty-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: var(--space-sm);
}

.empty-actions,
.support-actions {
  display: flex;
  justify-content: center;
  gap: var(--space-sm);
}

.modal-overlay {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-lg);
  background: rgba(44, 62, 80, 0.24);
  z-index: 1000;
}

.modal-card {
  width: min(640px, 100%);
  padding: var(--space-xl);
}

.modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-lg);
  margin-bottom: var(--space-lg);
}

.close-btn {
  border: none;
  background: transparent;
  font-size: 28px;
  line-height: 1;
  color: var(--text-secondary);
  cursor: pointer;
}

.modal-label {
  display: block;
  font-size: 12px;
  color: var(--text-muted);
  margin-bottom: var(--space-xs);
}

.modal-content {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.modal-text {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.8;
}

@media (max-width: 768px) {
  .context-banner,
  .context-actions,
  .filter-bar,
  .modal-header,
  .support-actions {
    flex-direction: column;
  }

  .question-actions {
    flex-direction: column;
  }
}
</style>
