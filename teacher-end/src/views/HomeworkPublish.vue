<template>
  <div class="homework-publish">
    <!-- 顶部导航 -->
    <AppNavBar />

    <div class="page-container">
      <!-- 筛选器模块 -->
      <section class="section filter-section">
        <FilterBar :filters="filterConfig" @change="handleFilterChange" />
        
        <!-- 次级筛选 -->
        <div class="secondary-filters">
          <div class="status-tabs">
            <button 
              v-for="status in statusOptions" 
              :key="status.value"
              class="status-tab"
              :class="{ active: currentStatus === status.value }"
              @click="currentStatus = status.value"
            >
              {{ status.label }}
              <span v-if="status.count" class="tab-count">{{ status.count }}</span>
            </button>
          </div>
          
          <button class="btn btn-primary add-btn">
            <svg class="add-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 5v14m-7-7h14"/>
            </svg>
            新增作业
          </button>
        </div>
      </section>

      <!-- 作业列表 -->
      <section class="section homework-section">
        <h2 class="section-title">作业</h2>
        <div class="homework-list">
          <DataCard 
            v-for="homework in filteredHomework" 
            :key="homework.id"
            class="homework-card"
          >
            <div class="homework-header">
              <h3 class="homework-name">{{ homework.name }}</h3>
              <StatusBadge :status="homework.status" />
            </div>
            <div class="homework-tags">
              <span class="tag type-tag">{{ homework.type }}</span>
            </div>
            <div class="homework-info">
              <div class="info-item">
                <span class="info-label">年级</span>
                <span class="info-value">{{ homework.grade }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">科目</span>
                <span class="info-value">{{ homework.subject }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">出卷人</span>
                <span class="info-value">{{ homework.creator }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">发布时间</span>
                <span class="info-value">{{ homework.publishTime }}</span>
              </div>
            </div>
            <div class="homework-actions">
              <button class="btn btn-secondary">编辑</button>
              <button class="btn btn-primary">发布</button>
            </div>
          </DataCard>
        </div>
        
        <div v-if="!isLoading && filteredHomework.length === 0" class="empty-state">
          <p>暂无作业数据</p>
        </div>
        <div v-if="errorMessage" class="empty-state">
          <p>{{ errorMessage }}</p>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import AppNavBar from '../components/AppNavBar.vue'
import FilterBar from '../components/FilterBar.vue'
import DataCard from '../components/DataCard.vue'
import StatusBadge from '../components/StatusBadge.vue'
import { fetchHomeworkPublishList, fetchHomeworkFilters } from '../services/api.js'

const currentStatus = ref('全部')
const homeworkData = ref([])
const filterConfig = ref([])
const isLoading = ref(false)
const errorMessage = ref('')
const selectedFilters = ref({
  subject: '数学',
  type: '',
})

const countByStatus = (status) => homeworkData.value.filter(homework => homework.status === status).length

const statusOptions = computed(() => [
  { label: '全部', value: '全部', count: homeworkData.value.length },
  { label: '待发布', value: '待发布', count: countByStatus('待发布') },
  { label: '草稿箱', value: '草稿', count: countByStatus('草稿') },
])

const buildFilterConfig = (filters) => [
  {
    key: 'subject',
    label: '学科',
    type: 'select',
    options: filters.subjects.map(subject => ({ label: subject, value: subject })),
    default: selectedFilters.value.subject,
  },
  {
    key: 'type',
    label: '作业类型',
    type: 'select',
    options: [
      { label: '全部', value: '' },
      ...filters.types.map(type => ({ label: type, value: type })),
    ],
    default: selectedFilters.value.type,
  },
]

const filteredHomework = computed(() => {
  if (currentStatus.value === '全部') {
    return homeworkData.value
  }

  return homeworkData.value.filter(homework => homework.status === currentStatus.value)
})

const loadFilterConfig = async () => {
  const filters = await fetchHomeworkFilters()
  filterConfig.value = buildFilterConfig(filters)
}

const loadHomeworkList = async (filters = selectedFilters.value) => {
  const result = await fetchHomeworkPublishList(filters)
  homeworkData.value = result.list
}

const loadData = async (filters = selectedFilters.value) => {
  try {
    isLoading.value = true
    errorMessage.value = ''
    await loadHomeworkList(filters)
  } catch (error) {
    console.error('Failed to load homework publish list', error)
    errorMessage.value = '加载作业发布列表失败，请稍后重试'
  } finally {
    isLoading.value = false
  }
}

const handleFilterChange = (filters) => {
  selectedFilters.value = {
    subject: filters.subject ?? selectedFilters.value.subject,
    type: filters.type ?? selectedFilters.value.type,
  }
  currentStatus.value = '全部'
  loadData(selectedFilters.value)
}

onMounted(async () => {
  try {
    isLoading.value = true
    errorMessage.value = ''
    await loadFilterConfig()
    await loadHomeworkList()
  } catch (error) {
    console.error('Failed to initialize homework publish page', error)
    errorMessage.value = '加载作业发布页面失败，请稍后重试'
  } finally {
    isLoading.value = false
  }
})
</script>

<style scoped>
.homework-publish {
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

.filter-section {
  background: var(--glass-bg);
  backdrop-filter: blur(12px);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
}

.secondary-filters {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: var(--space-md);
}

.status-tabs {
  display: flex;
  gap: var(--space-sm);
}

.status-tab {
  padding: var(--space-sm) var(--space-md);
  border: none;
  background: transparent;
  border-radius: var(--radius-md);
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: var(--space-xs);
}

.status-tab:hover {
  background: rgba(93, 156, 236, 0.1);
  color: var(--primary);
}

.status-tab.active {
  background: var(--primary);
  color: white;
}

.tab-count {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.3);
}

.add-btn {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
}

.add-icon {
  width: 16px;
  height: 16px;
}

.homework-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: var(--space-lg);
}

.homework-card {
  transition: transform 0.3s ease;
}

.homework-card:hover {
  transform: translateY(-4px);
}

.homework-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--space-sm);
}

.homework-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.homework-tags {
  margin-bottom: var(--space-md);
}

.tag {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
}

.type-tag {
  background: rgba(93, 156, 236, 0.1);
  color: var(--primary);
}

.homework-info {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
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

.homework-actions {
  display: flex;
  gap: var(--space-sm);
  padding-top: var(--space-md);
  border-top: 1px solid var(--glass-border);
}

.homework-actions .btn {
  flex: 1;
}

.empty-state {
  text-align: center;
  padding: var(--space-xl);
  color: var(--text-muted);
}
</style>
