<template>
  <div class="page-container">
    <AppNavBar />
    <section v-if="analysisData" class="section">
      <div class="detail-header">
        <div>
          <p class="breadcrumb">成绩报告 / {{ analysisData.examName }} / 试题解析</p>
          <h1 class="page-title">试题解析</h1>
          <p class="text-secondary">围绕题目正答率、知识点与复盘建议组织学生端试题解析页。</p>
        </div>
      </div>

      <div class="summary-bar glass-card mt-lg">
        <div class="summary-item">
          <span class="summary-label">考试</span>
          <span class="summary-value">{{ analysisData.examName }}</span>
        </div>
        <div class="summary-item">
          <span class="summary-label">学科</span>
          <span class="summary-value">{{ analysisData.subject }}</span>
        </div>
        <div class="summary-item">
          <span class="summary-label">题目数</span>
          <span class="summary-value">{{ analysisData.questions.length }}</span>
        </div>
      </div>

      <div v-if="analysisEntryContext" class="context-banner glass-card mt-lg">
        <div>
          <p class="context-label">当前来自错题本</p>
          <p class="context-title">第 {{ analysisEntryContext.no }} 题 · {{ analysisEntryContext.title }}</p>
        </div>
        <span class="context-tag">已定位到对应题目</span>
      </div>

      <div v-if="feedbackMessage" class="feedback-banner glass-card mt-lg">
        <p class="feedback-text">{{ feedbackMessage }}</p>
      </div>

      <div class="page-actions mt-lg">
        <button class="btn btn-secondary" type="button" @click="openRelatedErrorBook">查看复盘结果</button>
      </div>

      <div class="question-grid mt-lg">
        <DataCard v-for="question in analysisData.questions" :key="question.id" clickable :class="{ highlighted: question.id === highlightedQuestionId }">
          <template #header>
            <div class="card-header-row">
              <h3 class="card-title">第 {{ question.no }} 题 · {{ question.title }}</h3>
              <StatusBadge :status="question.status" />
            </div>
          </template>

          <div class="question-meta">
            <span class="meta-tag">{{ question.type }}</span>
            <span class="meta-tag subtle">{{ question.knowledgePoint }}</span>
            <span class="meta-text">正答率：{{ question.accuracy }}%</span>
          </div>

          <div class="accuracy-block">
            <div class="accuracy-bar">
              <div class="accuracy-fill" :style="{ width: `${question.accuracy}%` }"></div>
            </div>
          </div>

          <p class="analysis-text">{{ question.analysis }}</p>

          <template #footer>
            <div class="question-actions">
              <button class="btn btn-secondary" type="button" @click="openOriginalQuestion(question)">查看原题</button>
              <button class="btn btn-primary" type="button" @click="markForReview(question)">
                {{ question.addedToReview ? '已加入复盘' : '加入复盘' }}
              </button>
            </div>
          </template>
        </DataCard>
      </div>

      <div v-if="analysisData.questions.length === 0" class="empty-state glass-card mt-lg">
        <p class="text-muted">当前报告暂无可展示的试题解析。</p>
      </div>
    </section>

    <section v-else class="section">
      <DataCard>
        <h1 class="page-title">试题解析</h1>
        <p class="text-muted">未找到对应解析数据。</p>
      </DataCard>
    </section>

    <div v-show="showQuestionModal" class="modal-overlay" @click="closeOriginalQuestion">
      <div class="modal-card glass-card" @click.stop>
        <div class="modal-header">
          <div>
            <p class="context-label">查看原题</p>
            <h2 class="section-title">{{ activeQuestion?.title || '原题详情' }}</h2>
          </div>
          <button class="close-btn" type="button" @click="closeOriginalQuestion">×</button>
        </div>

        <div v-if="originalQuestionLoading" class="modal-content">
          <p class="text-muted">正在加载原题详情...</p>
        </div>
        <div v-else-if="originalQuestion" class="modal-content">
          <div class="modal-block">
            <span class="modal-label">题干</span>
            <p class="modal-text">{{ originalQuestion.stem }}</p>
          </div>
          <div class="modal-block">
            <span class="modal-label">参考答案</span>
            <p class="modal-text">{{ originalQuestion.answer }}</p>
          </div>
          <div class="modal-block">
            <span class="modal-label">复盘提示</span>
            <p class="modal-text">{{ originalQuestion.reviewHint }}</p>
          </div>
        </div>
        <div v-else class="modal-content">
          <p class="text-muted">暂无原题详情。</p>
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
import { addQuestionToReview, fetchOriginalQuestion, fetchQuestionAnalysis } from '../services/api.js'

const route = useRoute()
const router = useRouter()
const analysisData = ref(null)
const showQuestionModal = ref(false)
const activeQuestion = ref(null)
const originalQuestion = ref(null)
const originalQuestionLoading = ref(false)
const feedbackMessage = ref('')
const originalQuestionCache = ref({})

const highlightedQuestionId = computed(() => {
  return route.query.questionId ? Number(route.query.questionId) : null
})

const questionMap = computed(() => {
  const entries = (analysisData.value?.questions || []).map(item => [item.id, item])
  return new Map(entries)
})

const analysisEntryContext = computed(() => {
  if (!highlightedQuestionId.value || !analysisData.value) return null
  return questionMap.value.get(highlightedQuestionId.value) || null
})

const openOriginalQuestion = async (question) => {
  activeQuestion.value = question
  showQuestionModal.value = true
  originalQuestionLoading.value = true

  if (originalQuestionCache.value[question.id]) {
    originalQuestion.value = originalQuestionCache.value[question.id]
    originalQuestionLoading.value = false
    return
  }

  originalQuestion.value = null
  const detail = await fetchOriginalQuestion(route.params.id, question.id)
  originalQuestionCache.value = {
    ...originalQuestionCache.value,
    [question.id]: detail
  }
  originalQuestion.value = detail
  originalQuestionLoading.value = false
}

const closeOriginalQuestion = () => {
  showQuestionModal.value = false
}

const markForReview = async (question) => {
  if (question.addedToReview) {
    feedbackMessage.value = '该题已在复盘清单中'
    return
  }

  const result = await addQuestionToReview(route.params.id, question.id)
  feedbackMessage.value = result.message

  if (!analysisData.value) return

  analysisData.value = {
    ...analysisData.value,
    questions: analysisData.value.questions.map(item => (
      item.id === question.id
        ? { ...item, addedToReview: true }
        : item
    ))
  }
}

const openRelatedErrorBook = () => {
  if (!analysisData.value) return

  router.push({
    path: '/error-book',
    query: {
      reportId: route.params.id,
      subject: analysisData.value.subject
    }
  })
}

onMounted(async () => {
  analysisData.value = await fetchQuestionAnalysis(route.params.id)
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

.summary-bar {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-lg);
  padding: var(--space-lg);
}

.summary-item {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.summary-label {
  font-size: 12px;
  color: var(--text-muted);
}

.summary-value {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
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

.feedback-banner {
  padding: var(--space-md) var(--space-lg);
}

.feedback-text {
  font-size: 14px;
  color: var(--primary-dark);
  font-weight: 500;
}

.page-actions {
  display: flex;
  justify-content: flex-end;
}

.question-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: var(--space-lg);
}

.highlighted {
  outline: 2px solid rgba(93, 156, 236, 0.4);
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

.accuracy-block {
  margin-bottom: var(--space-md);
}

.accuracy-bar {
  width: 100%;
  height: 8px;
  border-radius: 999px;
  background: rgba(93, 156, 236, 0.14);
  overflow: hidden;
}

.accuracy-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--primary), var(--primary-light));
}

.analysis-text {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.7;
  flex: 1;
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
  width: min(720px, 100%);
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
  .summary-bar,
  .context-banner {
    grid-template-columns: 1fr;
    flex-direction: column;
  }

  .question-actions,
  .modal-header {
    flex-direction: column;
  }
}
</style>
