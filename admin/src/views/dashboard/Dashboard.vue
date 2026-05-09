<template>
  <div class="dashboard page-container">
    <div class="page-header">
      <h1 class="page-title">控制台</h1>
    </div>

    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <div class="stat-card glass-card">
          <div class="stat-icon" style="background: rgba(93, 156, 236, 0.15);">
            <el-icon :size="32" color="#5D9CEC"><User /></el-icon>
          </div>
          <div class="stat-content">
            <p class="stat-label">用户总数</p>
            <p class="stat-value">{{ stats.totalUsers }}</p>
            <p class="stat-sub">活跃 {{ stats.activeUsers }}</p>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card glass-card">
          <div class="stat-icon" style="background: rgba(39, 174, 96, 0.15);">
            <el-icon :size="32" color="#27ae60"><Cpu /></el-icon>
          </div>
          <div class="stat-content">
            <p class="stat-label">AI供应商</p>
            <p class="stat-value">{{ stats.totalProviders }}</p>
            <p class="stat-sub">启用 {{ stats.activeProviders }}</p>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card glass-card">
          <div class="stat-icon" style="background: rgba(241, 196, 15, 0.15);">
            <el-icon :size="32" color="#f39c12"><Document /></el-icon>
          </div>
          <div class="stat-content">
            <p class="stat-label">Prompt模板</p>
            <p class="stat-value">{{ stats.totalPrompts }}</p>
            <p class="stat-sub">启用 {{ stats.activePrompts }}</p>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card glass-card">
          <div class="stat-icon" style="background: rgba(155, 89, 182, 0.15);">
            <el-icon :size="32" color="#9b59b6"><Connection /></el-icon>
          </div>
          <div class="stat-content">
            <p class="stat-label">活跃绑定</p>
            <p class="stat-value">{{ stats.activeBindings }}</p>
          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="stats-row">
      <el-col :span="12">
        <div class="chart-card glass-card">
          <h3 class="card-title">今日AI服务调用统计</h3>
          <div class="stats-grid">
            <div class="mini-stat">
              <span class="mini-stat-value">{{ aiStats.todayRequests }}</span>
              <span class="mini-stat-label">调用次数</span>
            </div>
            <div class="mini-stat">
              <span class="mini-stat-value">{{ aiStats.todayTokens }}</span>
              <span class="mini-stat-label">消耗Tokens</span>
            </div>
            <div class="mini-stat">
              <span class="mini-stat-value">{{ formatCurrency(aiStats.todayCost) }}</span>
              <span class="mini-stat-label">消耗费用</span>
            </div>
            <div class="mini-stat">
              <span class="mini-stat-value">{{ aiStats.successRate }}%</span>
              <span class="mini-stat-label">成功率</span>
            </div>
          </div>
        </div>
      </el-col>
      <el-col :span="12">
        <div class="chart-card glass-card">
          <h3 class="card-title">系统健康状态</h3>
          <div class="health-list">
            <div class="health-item">
              <span>API服务</span>
              <el-tag :type="healthTagType(health.api)" size="small">{{ healthText(health.api) }}</el-tag>
            </div>
            <div class="health-item">
              <span>数据库</span>
              <el-tag :type="healthTagType(health.database)" size="small">{{ healthText(health.database) }}</el-tag>
            </div>
            <div class="health-item">
              <span>AI供应商</span>
              <el-tag :type="healthTagType(health.providers)" size="small">{{ healthText(health.providers) }}</el-tag>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20">
      <el-col :span="24">
        <div class="chart-card glass-card">
          <h3 class="card-title">快捷操作</h3>
          <div class="quick-actions">
            <el-button type="primary" @click="$router.push('/admin/system/user')">
              <el-icon><User /></el-icon>
              用户管理
            </el-button>
            <el-button type="success" @click="$router.push('/admin/settings/api-keys')">
              <el-icon><Cpu /></el-icon>
              API Keys
            </el-button>
            <el-button type="warning" @click="$router.push('/admin/ai/prompt')">
              <el-icon><Document /></el-icon>
              Prompt 模板
            </el-button>
            <el-button type="info" @click="$router.push('/admin/ai/binding')">
              <el-icon><Connection /></el-icon>
              场景绑定
            </el-button>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { User, Cpu, Document, Connection } from '@element-plus/icons-vue'
import { getDashboardOverview } from '@/api/dashboard'
import { formatCurrency } from '@/utils/format'

const stats = ref({
  totalUsers: 0,
  activeUsers: 0,
  totalProviders: 0,
  activeProviders: 0,
  totalPrompts: 0,
  activePrompts: 0,
  activeBindings: 0,
})

const aiStats = ref({
  todayRequests: 0,
  todayTokens: 0,
  todayCost: 0,
  successRate: 100,
})

const health = ref({
  api: 'healthy',
  database: 'healthy',
  providers: 'healthy',
})

const fetchOverview = async () => {
  try {
    const res = await getDashboardOverview()
    stats.value = { ...stats.value, ...(res.data.stats || {}) }
    aiStats.value = { ...aiStats.value, ...(res.data.aiStats || {}) }
    health.value = { ...health.value, ...(res.data.health || {}) }
  } catch (error) {
    ElMessage.error('加载控制台数据失败')
  }
}

const healthText = value => {
  if (value === 'warning') return '告警'
  if (value === 'error') return '异常'
  return '正常'
}

const healthTagType = value => {
  if (value === 'warning') return 'warning'
  if (value === 'error') return 'danger'
  return 'success'
}

onMounted(fetchOverview)
</script>

<style scoped>
.dashboard {
  padding: var(--space-lg);
}

.stats-row {
  margin-bottom: var(--space-lg);
}

.stat-card {
  display: flex;
  align-items: center;
  padding: var(--space-lg);
  gap: var(--space-md);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-content {
  flex: 1;
}

.stat-label {
  margin: 0;
  font-size: 14px;
  color: var(--text-secondary);
}

.stat-value {
  margin: var(--space-xs) 0 0;
  font-size: 28px;
  font-weight: 600;
  color: var(--text-primary);
}

.stat-sub {
  margin: 6px 0 0;
  font-size: 12px;
  color: var(--text-muted);
}

.chart-card {
  padding: var(--space-lg);
}

.card-title {
  margin: 0 0 var(--space-lg);
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-lg);
}

.mini-stat {
  text-align: center;
}

.mini-stat-value {
  display: block;
  font-size: 24px;
  font-weight: 600;
  color: var(--el-color-primary);
}

.mini-stat-label {
  display: block;
  margin-top: var(--space-xs);
  font-size: 12px;
  color: var(--text-secondary);
}

.health-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.health-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-sm) 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.health-item:last-child {
  border-bottom: none;
}

.quick-actions {
  display: flex;
  gap: var(--space-md);
  flex-wrap: wrap;
}
</style>
