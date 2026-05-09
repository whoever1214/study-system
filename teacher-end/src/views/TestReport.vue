<template>
  <div class="test-report">
    <!-- 顶部导航 -->
    <AppNavBar />

    <div class="page-container">
      <!-- 筛选器模块 -->
      <section class="section filter-section">
        <FilterBar :filters="filterConfig" @change="handleFilterChange" />
      </section>

      <!-- 测试模块 -->
      <section class="section test-section">
        <h2 class="section-title">测试</h2>
        <div class="test-list">
          <DataCard 
            v-for="test in testData" 
            :key="test.id"
            class="test-card"
          >
            <div class="test-header">
              <span class="test-category">{{ test.category }}</span>
              <StatusBadge :status="test.status" />
            </div>
            <h3 class="test-name">{{ test.name }}</h3>
            <div class="test-info">
              <div class="info-item">
                <span class="info-label">考试时间</span>
                <span class="info-value">{{ test.examTime }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">生成时间</span>
                <span class="info-value">{{ test.generateTime }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">班级</span>
                <span class="info-value">{{ test.class }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">学科</span>
                <span class="info-value">{{ test.subject }}</span>
              </div>
            </div>
            <div class="test-actions">
              <button class="btn btn-primary" @click="openReport(test)">查看报告</button>
            </div>
          </DataCard>
        </div>
        
        <div v-if="!isLoading && testData.length === 0" class="empty-state">
          <p>暂无测试数据</p>
        </div>
        <div v-if="errorMessage" class="empty-state">
          <p>{{ errorMessage }}</p>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AppNavBar from '../components/AppNavBar.vue'
import FilterBar from '../components/FilterBar.vue'
import DataCard from '../components/DataCard.vue'
import StatusBadge from '../components/StatusBadge.vue'
import { fetchExamFilters, fetchExamList } from '../services/api.js'

const router = useRouter()
const testData = ref([])
const filterConfig = ref([])
const isLoading = ref(false)
const errorMessage = ref('')

const buildFilterConfig = (filters) => [
  {
    key: 'academicYear',
    label: '学年',
    type: 'select',
    options: filters.academicYears.map(y => ({ label: y, value: y })),
    default: filters.academicYears[0]
  },
  {
    key: 'semester',
    label: '学期',
    type: 'select',
    options: filters.semesters.map(s => ({ label: s, value: s })),
    default: filters.semesters[0]
  },
  {
    key: 'grade',
    label: '年级',
    type: 'select',
    options: filters.grades.map(g => ({ label: g, value: g })),
    default: '高三'
  },
  {
    key: 'class',
    label: '班级',
    type: 'multi-select',
    options: ['全部', ...filters.classes].map(c => ({ label: c, value: c })),
    default: '全部'
  },
  {
    key: 'subject',
    label: '学科',
    type: 'select',
    options: filters.subjects.map(s => ({ label: s, value: s })),
    default: '数学'
  },
  {
    key: 'reportType',
    label: '报告',
    type: 'select',
    options: filters.reportTypes.map(r => ({ label: r, value: r })),
    default: '全部'
  }
]

const loadFilterConfig = async () => {
  const filterData = await fetchExamFilters()
  filterConfig.value = buildFilterConfig(filterData)
}

const loadExamList = async (filters = {}) => {
  const examResult = await fetchExamList(filters)
  testData.value = examResult.list
}

const loadData = async (filters = {}) => {
  try {
    isLoading.value = true
    errorMessage.value = ''
    await loadExamList(filters)
  } catch (err) {
    console.error('Failed to load exam list', err)
    errorMessage.value = '加载测试列表失败，请稍后重试'
  } finally {
    isLoading.value = false
  }
}

const handleFilterChange = (filters) => {
  loadData(filters)
}

const openReport = (test) => {
  router.push({
    path: '/exam-report-detail',
    query: { testId: test.id, subject: test.subject, class: test.class }
  })
}

onMounted(async () => {
  try {
    isLoading.value = true
    errorMessage.value = ''
    await loadFilterConfig()
    await loadExamList()
  } catch (err) {
    console.error('Failed to load exam list', err)
    errorMessage.value = '加载测试列表失败，请稍后重试'
  } finally {
    isLoading.value = false
  }
})
</script>

<style scoped>
.test-report { min-height: 100vh; }
.page-container { max-width: 1400px; margin: 0 auto; padding: var(--space-lg); }
.section { margin-bottom: var(--space-xl); }

.test-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: var(--space-lg);
}

.test-card { transition: transform 0.3s ease; }
.test-card:hover { transform: translateY(-4px); }

.test-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-sm); }
.test-category {
  font-size: 12px;
  font-weight: 500;
  color: var(--primary);
  background: rgba(93, 156, 236, 0.1);
  padding: 4px 10px;
  border-radius: 12px;
}
.test-name { font-size: 16px; font-weight: 600; color: var(--text-primary); margin-bottom: var(--space-md); }
.test-info { display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--space-sm); margin-bottom: var(--space-md); }
.info-item { display: flex; flex-direction: column; }
.info-label { font-size: 11px; color: var(--text-muted); }
.info-value { font-size: 13px; color: var(--text-secondary); }
.test-actions { padding-top: var(--space-md); border-top: 1px solid var(--glass-border); }
.test-actions .btn { width: 100%; }

.empty-state { text-align: center; padding: var(--space-xl); color: var(--text-muted); }

/* 下拉菜单（暂未使用，可按需保留） */
.report-dropdown { position: relative; width: 100%; }
.report-dropdown .btn { 
  width: 100%; 
  display: flex; 
  align-items: center; 
  justify-content: center; 
  gap: var(--space-xs);
}
.dropdown-arrow {
  width: 16px;
  height: 16px;
  transition: transform 0.3s ease;
}
.dropdown-arrow.open { transform: rotate(180deg); }

.dropdown-menu {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  margin-top: var(--space-xs);
  background: var(--bg-white);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  z-index: 100;
  overflow: hidden;
  animation: dropdownIn 0.2s ease;
}

@keyframes dropdownIn {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 14px;
  transition: all 0.2s ease;
}

.dropdown-item:hover {
  background: rgba(93, 156, 236, 0.1);
  color: var(--primary);
}

.dropdown-item svg {
  width: 18px;
  height: 18px;
}

/* 响应式 */
@media (max-width: 768px) {
  .info-cards { grid-template-columns: 1fr; }
}
</style>
