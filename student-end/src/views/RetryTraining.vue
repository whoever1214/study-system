<template>
  <div class="page-container">
    <AppNavBar />
    <section class="section">
      <DataCard v-if="isLoading">
        <h1 class="page-title">再练训练</h1>
        <p class="text-muted">正在加载训练内容...</p>
      </DataCard>

      <DataCard v-else-if="loadError">
        <h1 class="page-title">再练训练</h1>
        <p class="text-muted">{{ loadError }}</p>
        <div class="page-actions mt-lg page-actions-start">
          <button class="btn btn-secondary" type="button" @click="loadTrainingDetail">重新加载</button>
          <button class="btn btn-primary" type="button" @click="backToErrorBook">返回错题本</button>
        </div>
      </DataCard>

      <template v-else-if="trainingDetail">
        <div class="page-header">
          <div>
            <p class="breadcrumb">错题本 / {{ trainingDetail.sourceName }} / 再练训练</p>
            <h1 class="page-title">再练训练</h1>
            <p class="text-secondary">围绕错题知识点和当前复盘目标组织一轮针对性再练。</p>
          </div>
        </div>

        <div v-if="feedbackMessage" class="feedback-banner glass-card mt-lg">
          <p class="feedback-text">{{ feedbackMessage }}</p>
        </div>

        <div v-if="submitError" class="error-banner glass-card mt-lg">
          <p class="error-text">{{ submitError }}</p>
        </div>

        <div class="grid grid-3 mt-lg">
          <DataCard>
            <h2 class="section-title">题目上下文</h2>
            <p class="detail-title">{{ trainingDetail.questionTitle }}</p>
            <p class="detail-text">来源：{{ trainingDetail.sourceName }}</p>
            <p class="detail-text">学科：{{ trainingDetail.subject }}</p>
          </DataCard>

          <DataCard>
            <h2 class="section-title">训练焦点</h2>
            <p class="detail-text">知识点：{{ trainingDetail.knowledgePoint }}</p>
            <p class="detail-text">重点提示：{{ trainingDetail.focus }}</p>
          </DataCard>

          <DataCard>
            <h2 class="section-title">完成后</h2>
            <p class="detail-text">{{ trainingDetail.completionHint }}</p>
            <div class="page-actions mt-lg">
              <button class="btn btn-secondary" type="button" @click="backToErrorBook">返回错题本</button>
            </div>
          </DataCard>
        </div>

        <DataCard v-if="trainingDetail.lastTrainingSummary" class="mt-lg">
          <h2 class="section-title">上一次训练记录</h2>
          <div class="history-grid">
            <div>
              <p class="detail-label">训练结论</p>
              <p class="detail-text">{{ trainingDetail.lastTrainingSummary }}</p>
            </div>
            <div>
              <p class="detail-label">掌握度</p>
              <p class="detail-text">{{ trainingDetail.lastMasteryLevel || '未填写' }}</p>
            </div>
            <div>
              <p class="detail-label">易错点</p>
              <p class="detail-text">{{ trainingDetail.lastMistakeTags?.length ? trainingDetail.lastMistakeTags.join('、') : '未勾选' }}</p>
            </div>
          </div>
          <p class="detail-text mt-md">{{ trainingDetail.lastTrainingNote || '暂无补充记录。' }}</p>
        </DataCard>

        <DataCard class="mt-lg">
          <h2 class="section-title">题干与作答要求</h2>
          <p class="question-stem">{{ trainingDetail.questionStem }}</p>
        </DataCard>

        <DataCard class="mt-lg">
          <h2 class="section-title">建议步骤</h2>
          <ol class="step-list">
            <li v-for="step in trainingDetail.steps" :key="step">{{ step }}</li>
          </ol>
          <div class="page-actions mt-lg">
            <button class="btn btn-secondary" type="button" @click="openQuestionAnalysis">查看解析</button>
          </div>
        </DataCard>

        <DataCard class="mt-lg">
          <h2 class="section-title">训练作答区</h2>
          <div class="form-grid">
            <div class="form-item">
              <label class="detail-label">你的作答思路</label>
              <textarea
                v-model="trainingAnswer"
                class="textarea"
                rows="6"
                placeholder="写下本题的解题思路、关键步骤或完整作答"
              />
            </div>

            <div class="form-item">
              <label class="detail-label">本轮训练结果</label>
              <select v-model="trainingResult" class="select">
                <option value="已完成针对训练">已完成针对训练</option>
                <option value="仍需继续练习">仍需继续练习</option>
              </select>
            </div>

            <div class="form-item">
              <label class="detail-label">自评掌握度</label>
              <select v-model="masteryLevel" class="select">
                <option value="高">高</option>
                <option value="中">中</option>
                <option value="低">低</option>
              </select>
            </div>

            <div class="form-item">
              <label class="detail-label">本轮暴露的易错点</label>
              <div class="tag-group">
                <label v-for="tag in trainingDetail.mistakeTags" :key="tag" class="tag-option">
                  <input v-model="selectedMistakeTags" type="checkbox" :value="tag">
                  <span>{{ tag }}</span>
                </label>
              </div>
            </div>

            <div class="form-item">
              <label class="detail-label">训练记录</label>
              <textarea
                v-model="trainingNote"
                class="textarea"
                rows="4"
                placeholder="记录本轮再练的收获、卡点或下一步计划"
              />
            </div>
          </div>
          <div class="page-actions mt-lg">
            <button class="btn btn-secondary" type="button" @click="backToErrorBook">稍后继续</button>
            <button class="btn btn-primary" type="button" :disabled="isSubmitting" @click="submitTraining">
              {{ isSubmitting ? '提交中...' : '提交训练结果' }}
            </button>
          </div>
        </DataCard>

        <DataCard v-if="trainingDetail.history?.length" class="mt-lg">
          <h2 class="section-title">训练历史</h2>
          <div class="history-list">
            <div v-for="item in historyList" :key="item.submittedAt + item.summary" class="history-item">
              <div class="history-item-top">
                <strong>{{ item.summary }}</strong>
                <span class="history-time">{{ formatSubmittedAt(item.submittedAt) }}</span>
              </div>
              <p class="detail-text">掌握度：{{ item.masteryLevel || '未填写' }}</p>
              <p class="detail-text">易错点：{{ item.mistakeTags?.length ? item.mistakeTags.join('、') : '未勾选' }}</p>
              <p class="detail-text">{{ item.note || '暂无训练记录。' }}</p>
            </div>
          </div>
        </DataCard>
      </template>

      <DataCard v-else>
        <h1 class="page-title">再练训练</h1>
        <p class="text-muted">未找到对应训练内容。</p>
      </DataCard>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppNavBar from '../components/AppNavBar.vue'
import DataCard from '../components/DataCard.vue'
import { fetchRetryTrainingDetail, submitRetryTraining } from '../services/api.js'

const route = useRoute()
const router = useRouter()
const trainingDetail = ref(null)
const isLoading = ref(false)
const loadError = ref('')
const submitError = ref('')
const feedbackMessage = ref('')
const isSubmitting = ref(false)
const trainingAnswer = ref('')
const trainingResult = ref('已完成针对训练')
const masteryLevel = ref('中')
const selectedMistakeTags = ref([])
const trainingNote = ref('')

const historyList = computed(() => [...(trainingDetail.value?.history || [])].slice().reverse())

const backToErrorBook = () => {
  if (!trainingDetail.value) {
    router.push('/error-book')
    return
  }

  router.push({
    path: '/error-book',
    query: {
      reportId: trainingDetail.value.reportId,
      subject: trainingDetail.value.subject
    }
  })
}

const openQuestionAnalysis = () => {
  if (!trainingDetail.value?.reportId || !trainingDetail.value?.questionId) return
  router.push({
    path: `/reports/${trainingDetail.value.reportId}/analysis`,
    query: {
      questionId: trainingDetail.value.questionId,
      from: 'retry-training'
    }
  })
}

const applyDetailToForm = (detail) => {
  trainingAnswer.value = detail.latestAnswer || ''
  trainingResult.value = detail.lastTrainingSummary || '已完成针对训练'
  masteryLevel.value = detail.lastMasteryLevel || '中'
  selectedMistakeTags.value = Array.isArray(detail.lastMistakeTags) ? [...detail.lastMistakeTags] : []
  trainingNote.value = detail.lastTrainingNote || ''
}

const loadTrainingDetail = async () => {
  isLoading.value = true
  loadError.value = ''

  try {
    const detail = await fetchRetryTrainingDetail(route.params.id)
    trainingDetail.value = detail
    applyDetailToForm(detail)
  } catch (error) {
    loadError.value = error.message || '加载训练内容失败，请稍后重试。'
    trainingDetail.value = null
  } finally {
    isLoading.value = false
  }
}

const submitTraining = async () => {
  submitError.value = ''
  feedbackMessage.value = ''
  isSubmitting.value = true

  try {
    const result = await submitRetryTraining(route.params.id, {
      summary: trainingResult.value,
      masteryLevel: masteryLevel.value,
      mistakeTags: selectedMistakeTags.value,
      answer: trainingAnswer.value,
      note: trainingNote.value
    })

    feedbackMessage.value = result.message
    await loadTrainingDetail()
  } catch (error) {
    submitError.value = error.message || '提交训练结果失败，请稍后重试。'
  } finally {
    isSubmitting.value = false
  }
}

const formatSubmittedAt = (value) => {
  if (!value) return '未知时间'
  return value.replace('T', ' ').slice(0, 16)
}

onMounted(loadTrainingDetail)
</script>

<style scoped>
.section {
  margin-top: var(--space-lg);
}

.page-header {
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

.detail-text,
.question-stem {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.8;
}

.step-list {
  padding-left: 20px;
  color: var(--text-secondary);
  line-height: 1.9;
}

.form-grid {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.tag-group {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}

.tag-option {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(93, 156, 236, 0.12);
  color: var(--text-primary);
  font-size: 13px;
}

.textarea {
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-sm);
  background: var(--bg-white);
  font-size: 14px;
  resize: vertical;
}

.textarea:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(93, 156, 236, 0.1);
}

.page-actions {
  display: flex;
  gap: var(--space-sm);
  justify-content: flex-end;
}

.page-actions-start {
  justify-content: flex-start;
}

.feedback-banner,
.error-banner {
  padding: var(--space-md) var(--space-lg);
}

.feedback-text {
  font-size: 14px;
  color: var(--primary-dark);
  font-weight: 500;
}

.error-text {
  font-size: 14px;
  color: #c0392b;
  font-weight: 500;
}

.history-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: var(--space-lg);
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.history-item {
  padding: var(--space-md);
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.5);
}

.history-item-top {
  display: flex;
  justify-content: space-between;
  gap: var(--space-md);
  margin-bottom: var(--space-sm);
}

.history-time {
  font-size: 12px;
  color: var(--text-muted);
}

@media (max-width: 768px) {
  .page-actions,
  .history-item-top {
    flex-direction: column;
  }
}
</style>
