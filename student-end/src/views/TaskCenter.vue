<template>
  <div class="page-container">
    <AppNavBar />
    <section class="section">
      <h1 class="page-title">学习任务</h1>
      <p class="text-secondary">学习任务页面统一承接作业、练习和试卷任务，延续学生端一致的轻量筛选与卡片列表模式。</p>

      <div v-if="taskFeedbackMessage" class="feedback-banner glass-card mt-lg">
        <p class="feedback-text">{{ taskFeedbackMessage }}</p>
      </div>

      <div class="filter-bar glass-card mt-lg">
        <div class="filter-item">
          <label class="filter-label">类型</label>
          <select class="select" v-model="selectedCategory" @change="loadTasks">
            <option v-for="category in filterOptions.categories" :key="category" :value="category">{{ category }}</option>
          </select>
        </div>
        <div class="filter-item">
          <label class="filter-label">状态</label>
          <select class="select" v-model="selectedStatus" @change="loadTasks">
            <option v-for="status in filterOptions.statuses" :key="status" :value="status">{{ status }}</option>
          </select>
        </div>
      </div>

      <div class="task-grid mt-lg">
        <DataCard
          v-for="task in taskList"
          :key="task.id"
          clickable
        >
          <template #header>
            <div class="card-header-row">
              <h3 class="card-title">{{ task.title }}</h3>
              <StatusBadge :status="task.status" />
            </div>
          </template>

          <div class="task-meta">
            <span class="meta-tag">{{ task.category }}</span>
            <span class="meta-tag subtle">{{ task.subject }}</span>
            <span class="meta-text">发布时间：{{ task.publishTime }}</span>
          </div>

          <p class="task-summary">{{ task.summary }}</p>

          <template #footer>
            <div class="task-actions">
              <button class="btn btn-secondary" type="button" @click="openTaskDetail(task)">查看详情</button>
              <button class="btn btn-primary" type="button" @click="startTask(task)">继续处理</button>
            </div>
          </template>
        </DataCard>
      </div>

      <div v-if="!isLoading && taskList.length === 0" class="empty-state glass-card mt-lg">
        <p class="text-muted">暂无符合条件的学习任务。</p>
      </div>
    </section>

    <div v-if="showTaskModal && activeTask" class="modal-overlay" @click="closeTaskModal">
      <div class="modal-card glass-card" @click.stop>
        <div class="modal-header">
          <div>
            <p class="modal-label">任务详情</p>
            <h2 class="section-title">{{ activeTask.title }}</h2>
          </div>
          <button class="close-btn" type="button" @click="closeTaskModal">×</button>
        </div>

        <div class="modal-content">
          <div class="detail-item">
            <span class="detail-label">任务目标</span>
            <span class="detail-value">{{ activeTask.detail?.goal }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">教师提示</span>
            <span class="detail-value">{{ activeTask.detail?.teacherTip }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">下一步</span>
            <span class="detail-value">{{ activeTask.detail?.nextAction }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppNavBar from '../components/AppNavBar.vue'
import DataCard from '../components/DataCard.vue'
import StatusBadge from '../components/StatusBadge.vue'
import { continueTask, fetchTaskDetail, fetchTaskFilters, fetchTaskList } from '../services/api.js'

const router = useRouter()
const filterOptions = ref({
  categories: [],
  statuses: []
})
const selectedCategory = ref('全部')
const selectedStatus = ref('全部')
const taskList = ref([])
const isLoading = ref(false)
const taskFeedbackMessage = ref('')
const showTaskModal = ref(false)
const activeTask = ref(null)

const loadTasks = async () => {
  isLoading.value = true
  const result = await fetchTaskList({
    category: selectedCategory.value,
    status: selectedStatus.value
  })
  taskList.value = result.list
  isLoading.value = false
}

const openTaskDetail = async (task) => {
  activeTask.value = await fetchTaskDetail(task.id)
  showTaskModal.value = true
}

const closeTaskModal = () => {
  showTaskModal.value = false
  activeTask.value = null
}

const startTask = async (task) => {
  const result = await continueTask(task.id)
  taskFeedbackMessage.value = result.message
  router.push(`/tasks/${task.id}/execute`)
}

onMounted(async () => {
  filterOptions.value = await fetchTaskFilters()
  selectedCategory.value = '全部'
  selectedStatus.value = '全部'
  await loadTasks()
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

.task-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: var(--space-lg);
}

.card-header-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-md);
}

.task-meta {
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

.task-summary {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.7;
  flex: 1;
}

.task-actions {
  display: flex;
  gap: var(--space-sm);
}

.task-actions .btn {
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
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  text-align: right;
}

@media (max-width: 768px) {
  .filter-bar,
  .task-actions,
  .modal-header,
  .detail-item {
    flex-direction: column;
  }

  .detail-value {
    text-align: left;
  }
}
</style>
