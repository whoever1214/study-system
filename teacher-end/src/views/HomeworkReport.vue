<template>
  <div class="homework-report">
    <!-- 顶部导航 -->
    <AppNavBar />

    <div class="page-container">
      <!-- 筛选器模块 -->
      <section class="section filter-section">
        <div class="filter-tabs">
          <button 
            class="filter-tab"
            :class="{ active: filterType === 'all' }"
            @click="handleFilterTypeChange('all')"
          >
            全部作业
          </button>
          <button 
            class="filter-tab"
            :class="{ active: filterType === 'generated' }"
            @click="handleFilterTypeChange('generated')"
          >
            已生成报告
          </button>
        </div>

        <FilterBar 
          v-if="filterType === 'all'"
          :filters="allFilterConfig" 
          @change="handleFilterChange" 
        />
        <FilterBar 
          v-else
          :filters="generatedFilterConfig" 
          @change="handleFilterChange" 
        />
      </section>

      <!-- 作业列表 -->
      <section class="section homework-section">
        <h2 class="section-title">作业</h2>
        <div class="homework-list">
          <DataCard 
            v-for="homework in homeworkData" 
            :key="homework.id"
            class="homework-card"
          >
            <div class="homework-header">
              <h3 class="homework-name">{{ homework.name }}</h3>
              <StatusBadge :status="homework.status" />
            </div>
            <div class="homework-info">
              <div class="info-item">
                <span class="info-label">年级</span>
                <span class="info-value">{{ homework.grade }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">出卷人</span>
                <span class="info-value">{{ homework.creator }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">发布时间</span>
                <span class="info-value">{{ homework.publishTime }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">学科</span>
                <span class="info-value">{{ homework.subject }}</span>
              </div>
            </div>
            <div class="homework-actions">
              <button class="btn btn-secondary">查看详情</button>
              <button class="btn btn-primary">查看报告</button>
            </div>
          </DataCard>
        </div>
        
        <div v-if="!isLoading && homeworkData.length === 0" class="empty-state">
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
import { fetchHomeworkReports, fetchExamFilters } from '../services/api.js'

const filterType = ref('all')
const homeworkData = ref([])
const allFilterConfig = ref([])
const generatedFilterConfig = ref([])
const isLoading = ref(false)
const errorMessage = ref('')
const selectedFilters = ref({
  academicYear: '2025-2026',
  semester: '第一学期',
  grade: '高三',
})

const buildFilterConfig = (filters) => ([
  {
    key: 'academicYear',
    label: '学年',
    type: 'select',
    options: filters.academicYears.map(year => ({ label: year, value: year })),
    default: selectedFilters.value.academicYear,
  },
  {
    key: 'semester',
    label: '学期',
    type: 'select',
    options: filters.semesters.map(semester => ({ label: semester, value: semester })),
    default: selectedFilters.value.semester,
  },
  {
    key: 'grade',
    label: '年级',
    type: 'select',
    options: filters.grades.map(grade => ({ label: grade, value: grade })),
    default: selectedFilters.value.grade,
  },
])

const currentRequestFilters = computed(() => ({
  ...selectedFilters.value,
  generatedOnly: filterType.value === 'generated',
}))

const loadFilterConfig = async () => {
  const filters = await fetchExamFilters()
  const config = buildFilterConfig(filters)
  allFilterConfig.value = config
  generatedFilterConfig.value = config
}

const loadHomeworkList = async (filters = currentRequestFilters.value) => {
  const result = await fetchHomeworkReports(filters)
  homeworkData.value = result.list
}

const loadData = async (filters = currentRequestFilters.value) => {
  try {
    isLoading.value = true
    errorMessage.value = ''
    await loadHomeworkList(filters)
  } catch (error) {
    console.error('Failed to load homework report list', error)
    errorMessage.value = '加载作业报告列表失败，请稍后重试'
  } finally {
    isLoading.value = false
  }
}

const handleFilterChange = (filters) => {
  selectedFilters.value = {
    academicYear: filters.academicYear ?? selectedFilters.value.academicYear,
    semester: filters.semester ?? selectedFilters.value.semester,
    grade: filters.grade ?? selectedFilters.value.grade,
  }
  loadData(currentRequestFilters.value)
}

const handleFilterTypeChange = (type) => {
  filterType.value = type
  loadData({
    ...selectedFilters.value,
    generatedOnly: type === 'generated',
  })
}

onMounted(async () => {
  try {
    isLoading.value = true
    errorMessage.value = ''
    await loadFilterConfig()
    await loadHomeworkList()
  } catch (error) {
    console.error('Failed to initialize homework report page', error)
    errorMessage.value = '加载作业报告页面失败，请稍后重试'
  } finally {
    isLoading.value = false
  }
})
</script>

<style scoped>
.homework-report {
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

.filter-tabs {
  display: flex;
  gap: var(--space-sm);
  margin-bottom: var(--space-lg);
}

.filter-tab {
  padding: var(--space-sm) var(--space-lg);
  border: none;
  background: transparent;
  border-radius: var(--radius-md);
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.3s ease;
}

.filter-tab:hover {
  background: rgba(93, 156, 236, 0.1);
  color: var(--primary);
}

.filter-tab.active {
  background: var(--primary);
  color: white;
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
  margin-bottom: var(--space-md);
}

.homework-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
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
