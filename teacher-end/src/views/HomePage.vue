<template>
  <div class="home-page">
    <!-- 顶部导航 -->
    <AppNavBar>
      <template #userInfo>
        <UserInfoPanel v-if="userInfo" :user-info="userInfo" />
      </template>
    </AppNavBar>

    <div class="page-container">
      <!-- 主要内容区域 -->
      <div class="main-content">
        <!-- 考试学情分析 -->
        <section class="section exam-analysis">
          <h2 class="section-title">考试学情分析</h2>
          <div class="grid grid-4">
            <DataCard>
              <div class="stat-item">
                <div class="stat-value">{{ summary?.totalExams ?? '-' }}</div>
                <div class="stat-label">总考试次数</div>
              </div>
            </DataCard>
            <DataCard>
              <div class="stat-item">
                <div class="stat-value">{{ summary?.avgScore ?? '-' }}</div>
                <div class="stat-label">平均分</div>
              </div>
            </DataCard>
            <DataCard>
              <div class="stat-item">
                <div class="stat-value">{{ summary ? summary.passRate + '%' : '-' }}</div>
                <div class="stat-label">及格率</div>
              </div>
            </DataCard>
            <DataCard>
              <div class="stat-item">
                <div class="stat-value">{{ summary?.excellentCount ?? '-' }}</div>
                <div class="stat-label">优秀人数</div>
              </div>
            </DataCard>
          </div>
        </section>

        <!-- 班级学情 -->
        <section class="section class-analysis">
          <h2 class="section-title">班级学情</h2>
          <DataCard>
            <DataTable 
              :columns="classColumns" 
              :data="classData"
              row-key="class"
            >
              <template #cell-completion="{ value }">
                <div class="completion-cell">
                  <div class="completion-bar">
                    <div class="completion-fill" :style="{ width: value + '%' }"></div>
                  </div>
                  <span class="completion-text">{{ value }}%</span>
                </div>
              </template>
            </DataTable>
          </DataCard>
        </section>

        <section v-if="errorMessage" class="section">
          <p class="text-error">{{ errorMessage }}</p>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import AppNavBar from '../components/AppNavBar.vue'
import UserInfoPanel from '../components/UserInfoPanel.vue'
import DataCard from '../components/DataCard.vue'
import DataTable from '../components/DataTable.vue'
import { 
  fetchCurrentUser, 
  fetchClassActivity, 
  fetchDashboardSummary 
} from '../services/api.js'

const userInfo = ref(null)

const classColumns = [
  { key: 'rank', label: '名次', width: '80px' },
  { key: 'class', label: '班级' },
  { key: 'onlineCount', label: '网阅次数' },
  { key: 'handCount', label: '手阅次数' },
  { key: 'practiceCount', label: '练习次数' },
  { key: 'completion', label: '练习完成率' }
]

const classData = ref([])
const summary = ref(null)

const isLoading = ref(false)
const errorMessage = ref('')

onMounted(async () => {
  try {
    isLoading.value = true
    const [user, activity, summaryData] = await Promise.all([
      fetchCurrentUser(),
      fetchClassActivity(),
      fetchDashboardSummary()
    ])
    userInfo.value = user
    classData.value = activity
    summary.value = summaryData
  } catch (err) {
    console.error('Failed to load home page data', err)
    errorMessage.value = '加载首页数据失败，请稍后重试'
  } finally {
    isLoading.value = false
  }
})
</script>

<style scoped>
.home-page {
  min-height: 100vh;
}

.page-container {
  padding: var(--space-lg);
}

.main-content {
  max-width: 1400px;
  margin: 0 auto;
}

.section {
  margin-bottom: var(--space-xl);
}

.exam-analysis {
  margin-bottom: var(--space-xl);
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: var(--primary);
  margin-bottom: var(--space-xs);
}

.stat-label {
  font-size: 14px;
  color: var(--text-muted);
}

.completion-cell {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.completion-bar {
  flex: 1;
  height: 8px;
  background: rgba(93, 156, 236, 0.2);
  border-radius: 4px;
  overflow: hidden;
}

.completion-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--primary), var(--primary-light));
  border-radius: 4px;
  transition: width 0.3s ease;
}

.completion-text {
  font-size: 13px;
  color: var(--text-secondary);
  min-width: 40px;
}

.text-error {
  color: #e74c3c;
  font-size: 14px;
}
</style>
