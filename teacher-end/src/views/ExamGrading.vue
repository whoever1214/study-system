<template>
  <div class="exam-grading">
    <!-- 顶部导航 -->
    <AppNavBar />

    <div class="page-container">
      <!-- 次级导航 -->
      <SecondaryNav 
        :items="tabItems" 
        v-model="activeTab" 
      />

      <!-- 主模块: 考试列表 -->
      <section class="section exam-section">
        <div class="exam-list">
          <DataCard 
            v-for="exam in currentExams" 
            :key="exam.id"
            class="exam-card"
          >
            <div class="exam-header">
              <h3 class="exam-name">{{ exam.name }}</h3>
              <StatusBadge :status="exam.status" />
            </div>
            <div class="exam-info">
              <div class="info-item">
                <span class="info-label">考试时间</span>
                <span class="info-value">{{ exam.examTime }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">学科</span>
                <span class="info-value">{{ exam.subject }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">班级</span>
                <span class="info-value">{{ exam.class }}</span>
              </div>
            </div>
            <div class="exam-progress">
              <div class="progress-info">
                <span>阅卷进度</span>
                <span class="progress-text">{{ exam.submitCount }}/{{ exam.totalCount }}</span>
              </div>
              <div class="progress-bar">
                <div 
                  class="progress-fill" 
                  :style="{ width: examProgressWidth(exam) + '%' }"
                ></div>
              </div>
            </div>
            <div class="exam-actions">
              <button class="btn btn-primary">开始阅卷</button>
            </div>
          </DataCard>
        </div>
        
        <div v-if="!isLoading && currentExams.length === 0" class="empty-state">
          <p>暂无{{ activeTab === 'pending' ? '待阅卷' : '已结束' }}的考试</p>
        </div>
        <div v-if="errorMessage" class="empty-state">
          <p>{{ errorMessage }}</p>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import AppNavBar from '../components/AppNavBar.vue'
import SecondaryNav from '../components/SecondaryNav.vue'
import DataCard from '../components/DataCard.vue'
import StatusBadge from '../components/StatusBadge.vue'
import { fetchExamGrading } from '../services/api.js'

const activeTab = ref('pending')
const pendingExams = ref([])
const completedExams = ref([])
const isLoading = ref(false)
const errorMessage = ref('')

const tabItems = computed(() => [
  { label: '待阅卷', value: 'pending', count: pendingExams.value.length },
  { label: '已结束', value: 'completed', count: completedExams.value.length },
])

const currentExams = computed(() => {
  return activeTab.value === 'pending' ? pendingExams.value : completedExams.value
})

const examProgressWidth = (exam) => {
  if (!exam.totalCount) {
    return 0
  }

  return Math.min(100, Math.round((exam.submitCount / exam.totalCount) * 100))
}

const loadExamList = async (type) => {
  const data = await fetchExamGrading(type)
  if (type === 'pending') {
    pendingExams.value = data
    return
  }

  completedExams.value = data
}

const loadData = async (type = activeTab.value) => {
  try {
    isLoading.value = true
    errorMessage.value = ''
    await loadExamList(type)
  } catch (error) {
    console.error('Failed to load exam grading list', error)
    errorMessage.value = '加载考试阅卷列表失败，请稍后重试'
  } finally {
    isLoading.value = false
  }
}

watch(activeTab, (type) => {
  if (type === 'pending' && pendingExams.value.length > 0) {
    return
  }

  if (type === 'completed' && completedExams.value.length > 0) {
    return
  }

  loadData(type)
})

onMounted(() => {
  loadData('pending')
})
</script>

<style scoped>
.exam-grading {
  min-height: 100vh;
}

.page-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: var(--space-lg);
}

.section {
  margin-bottom: var(--space-xl);
}

.exam-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: var(--space-lg);
}

.exam-card {
  transition: transform 0.3s ease;
}

.exam-card:hover {
  transform: translateY(-4px);
}

.exam-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--space-md);
}

.exam-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.exam-info {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-sm);
  margin-bottom: var(--space-md);
}

.info-item {
  display: flex;
  flex-direction: column;
}

.info-label {
  font-size: 11px;
  color: var(--text-muted);
}

.info-value {
  font-size: 13px;
  color: var(--text-secondary);
}

.exam-progress {
  margin-bottom: var(--space-md);
}

.progress-info {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--text-muted);
  margin-bottom: var(--space-xs);
}

.progress-text {
  color: var(--primary);
  font-weight: 500;
}

.progress-bar {
  height: 6px;
  background: rgba(93, 156, 236, 0.2);
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--primary), var(--primary-light));
  border-radius: 3px;
  transition: width 0.3s ease;
}

.exam-actions .btn {
  width: 100%;
}

.empty-state {
  text-align: center;
  padding: var(--space-xl);
  color: var(--text-muted);
}
</style>
