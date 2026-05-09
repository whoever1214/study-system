<template>
  <div class="page-container">
    <AppNavBar />
    <section class="section">
      <DataCard v-if="isLoading">
        <h1 class="page-title">任务执行</h1>
        <p class="text-muted">正在加载任务执行内容...</p>
      </DataCard>

      <DataCard v-else-if="loadError">
        <h1 class="page-title">任务执行</h1>
        <p class="text-muted">{{ loadError }}</p>
        <div class="page-actions mt-lg page-actions-start">
          <button class="btn btn-secondary" type="button" @click="loadExecutionDetail">重新加载</button>
          <button class="btn btn-primary" type="button" @click="backToTaskCenter">返回任务列表</button>
        </div>
      </DataCard>

      <template v-else-if="executionDetail">
        <div class="page-header">
          <div>
            <p class="breadcrumb">学习任务 / {{ executionDetail.title }} / 任务执行</p>
            <h1 class="page-title">任务执行</h1>
            <p class="text-secondary">围绕当前任务目标、教师提示与执行步骤组织任务执行页。</p>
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
            <h2 class="section-title">任务上下文</h2>
            <p class="detail-title">{{ executionDetail.title }}</p>
            <p class="detail-text">学科：{{ executionDetail.subject }}</p>
            <p class="detail-text">类型：{{ executionDetail.category }}</p>
            <p class="detail-text">发布时间：{{ executionDetail.publishTime }}</p>
          </DataCard>

          <DataCard>
            <h2 class="section-title">执行目标</h2>
            <p class="detail-text">{{ executionDetail.goal }}</p>
            <p class="detail-text">教师提示：{{ executionDetail.teacherTip }}</p>
            <p class="detail-text">当前状态：{{ executionDetail.currentStatus }}</p>
          </DataCard>

          <DataCard>
            <h2 class="section-title">下一步</h2>
            <p class="detail-text">{{ executionDetail.nextAction }}</p>
            <div class="page-actions mt-lg">
              <button class="btn btn-secondary" type="button" @click="backToTaskCenter">返回任务列表</button>
            </div>
          </DataCard>
        </div>

        <DataCard v-if="executionDetail.lastExecutionSummary" class="mt-lg">
          <h2 class="section-title">上一次执行记录</h2>
          <div class="history-grid">
            <div>
              <p class="detail-label">执行结论</p>
              <p class="detail-text">{{ executionDetail.lastExecutionSummary }}</p>
            </div>
            <div>
              <p class="detail-label">信心等级</p>
              <p class="detail-text">{{ executionDetail.lastConfidenceLevel || '未填写' }}</p>
            </div>
            <div>
              <p class="detail-label">当前卡点</p>
              <p class="detail-text">{{ executionDetail.lastBlocker || '无' }}</p>
            </div>
          </div>
          <p class="detail-text mt-md">{{ executionDetail.lastExecutionNote || '暂无补充记录。' }}</p>
        </DataCard>

        <DataCard class="mt-lg">
          <h2 class="section-title">执行步骤</h2>
          <ol class="step-list">
            <li v-for="step in executionDetail.steps" :key="step">{{ step }}</li>
          </ol>
        </DataCard>

        <DataCard class="mt-lg">
          <h2 class="section-title">执行记录</h2>
          <div class="form-grid">
            <div class="form-item">
              <label class="detail-label">当前执行结果</label>
              <select v-model="executionResult" class="select">
                <option value="本次任务已完成">本次任务已完成</option>
                <option value="仍需继续处理">仍需继续处理</option>
              </select>
            </div>

            <div class="form-item">
              <label class="detail-label">当前作答 / 处理结果</label>
              <textarea
                v-model="executionAnswer"
                class="textarea"
                rows="6"
                placeholder="记录当前完成的作答、训练过程、推导过程或处理结果"
              />
            </div>

            <div class="form-item">
              <label class="detail-label">执行信心等级</label>
              <select v-model="confidenceLevel" class="select">
                <option value="高">高</option>
                <option value="中">中</option>
                <option value="低">低</option>
              </select>
            </div>

            <div v-if="executionResult === '仍需继续处理'" class="form-item">
              <label class="detail-label">当前卡点</label>
              <textarea
                v-model="executionBlocker"
                class="textarea"
                rows="3"
                placeholder="说明还卡在哪里，方便后续继续处理"
              />
            </div>

            <div class="form-item">
              <label class="detail-label">执行记录</label>
              <textarea
                v-model="executionNote"
                class="textarea"
                rows="4"
                placeholder="记录当前执行进展、疑问、收获或下一步计划"
              />
            </div>
          </div>
          <div class="page-actions mt-lg">
            <button class="btn btn-secondary" type="button" @click="backToTaskCenter">稍后处理</button>
            <button class="btn btn-primary" type="button" :disabled="isSubmitting" @click="submitExecution">
              {{ isSubmitting ? '提交中...' : '提交执行结果' }}
            </button>
          </div>
        </DataCard>

        <DataCard v-if="executionDetail.history?.length" class="mt-lg">
          <h2 class="section-title">执行历史</h2>
          <div class="history-list">
            <div v-for="item in historyList" :key="item.submittedAt + item.summary" class="history-item">
              <div class="history-item-top">
                <strong>{{ item.summary }}</strong>
                <span class="history-time">{{ formatSubmittedAt(item.submittedAt) }}</span>
              </div>
              <p class="detail-text">信心等级：{{ item.confidenceLevel || '未填写' }}</p>
              <p class="detail-text">当前卡点：{{ item.blocker || '无' }}</p>
              <p class="detail-text">执行记录：{{ item.note || '暂无记录。' }}</p>
            </div>
          </div>
        </DataCard>
      </template>

      <DataCard v-else>
        <h1 class="page-title">任务执行</h1>
        <p class="text-muted">未找到对应任务内容。</p>
      </DataCard>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppNavBar from '../components/AppNavBar.vue'
import DataCard from '../components/DataCard.vue'
import { fetchTaskExecutionDetail, submitTaskExecution } from '../services/api.js'

const route = useRoute()
const router = useRouter()
const executionDetail = ref(null)
const isLoading = ref(false)
const loadError = ref('')
const submitError = ref('')
const feedbackMessage = ref('')
const isSubmitting = ref(false)
const executionResult = ref('本次任务已完成')
const executionAnswer = ref('')
const executionNote = ref('')
const executionBlocker = ref('')
const confidenceLevel = ref('中')

const historyList = computed(() => [...(executionDetail.value?.history || [])].slice().reverse())

const backToTaskCenter = () => {
  router.push('/tasks')
}

const applyDetailToForm = (detail) => {
  executionResult.value = detail.lastExecutionSummary || '本次任务已完成'
  executionAnswer.value = detail.latestAnswer || ''
  executionNote.value = detail.lastExecutionNote || ''
  executionBlocker.value = detail.lastBlocker || ''
  confidenceLevel.value = detail.lastConfidenceLevel || '中'
}

const loadExecutionDetail = async () => {
  isLoading.value = true
  loadError.value = ''

  try {
    const detail = await fetchTaskExecutionDetail(route.params.id)
    executionDetail.value = detail
    applyDetailToForm(detail)
  } catch (error) {
    loadError.value = error.message || '加载任务执行内容失败，请稍后重试。'
    executionDetail.value = null
  } finally {
    isLoading.value = false
  }
}

const submitExecution = async () => {
  submitError.value = ''
  feedbackMessage.value = ''
  isSubmitting.value = true

  try {
    const result = await submitTaskExecution(route.params.id, {
      summary: executionResult.value,
      answer: executionAnswer.value,
      note: executionNote.value,
      blocker: executionBlocker.value,
      confidenceLevel: confidenceLevel.value
    })

    feedbackMessage.value = result.message
    await loadExecutionDetail()
  } catch (error) {
    submitError.value = error.message || '提交执行结果失败，请稍后重试。'
  } finally {
    isSubmitting.value = false
  }
}

const formatSubmittedAt = (value) => {
  if (!value) return '未知时间'
  return value.replace('T', ' ').slice(0, 16)
}

onMounted(loadExecutionDetail)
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

.detail-text {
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

.select,
.textarea {
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-sm);
  background: var(--bg-white);
  font-size: 14px;
}

.textarea {
  resize: vertical;
}

.select:focus,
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
  color: #c53b5b;
  font-weight: 500;
}

.history-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-md);
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.history-item {
  padding: var(--space-md);
  border-radius: var(--radius-md);
  background: rgba(255, 255, 255, 0.62);
  border: 1px solid rgba(147, 163, 184, 0.16);
}

.history-item-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
  margin-bottom: var(--space-sm);
}

.history-time {
  font-size: 12px;
  color: var(--text-muted);
}

@media (max-width: 768px) {
  .page-actions {
    flex-direction: column;
  }

  .history-grid {
    grid-template-columns: 1fr;
  }
}
</style>
