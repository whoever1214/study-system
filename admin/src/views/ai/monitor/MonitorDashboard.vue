<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">AI 监控</h1>
    </div>

    <el-row :gutter="20" class="stats-row">
      <el-col :span="6" v-for="card in summaryCards" :key="card.label">
        <div class="stat-card glass-card">
          <div class="stat-label">{{ card.label }}</div>
          <div class="stat-value">{{ card.value }}</div>
        </div>
      </el-col>
    </el-row>

    <div class="content-card">
      <h3 class="section-title">Provider / 配置运行概览</h3>
      <el-table :data="providerStats" :row-key="getProviderRowKey" v-loading="loading" stripe>
        <el-table-column prop="providerName" label="Provider" min-width="160" />
        <el-table-column prop="credentialName" label="配置" min-width="180" />
        <el-table-column prop="status" label="状态" width="110">
          <template #default="{ row }">
            <StatusTag :status="row.status" :text="row.status === 'active' ? '启用' : '禁用'" />
          </template>
        </el-table-column>
        <el-table-column prop="requests" label="请求数" width="120" />
        <el-table-column prop="successRate" label="成功率" width="120">
          <template #default="{ row }">{{ row.successRate }}%</template>
        </el-table-column>
        <el-table-column prop="avgLatency" label="平均延迟" width="120">
          <template #default="{ row }">{{ row.avgLatency }}ms</template>
        </el-table-column>
        <el-table-column prop="totalTokens" label="累计 Tokens" min-width="140">
          <template #default="{ row }">{{ formatNumber(row.totalTokens) }}</template>
        </el-table-column>
        <el-table-column prop="totalCost" label="累计费用" min-width="120">
          <template #default="{ row }">{{ formatCurrency(row.totalCost) }}</template>
        </el-table-column>
      </el-table>
    </div>

    <div class="content-card" style="margin-top: 16px;">
      <h3 class="section-title">最近调用</h3>
      <el-table :data="recentLogs" :row-key="getRecentLogRowKey" stripe>
        <el-table-column prop="providerName" label="Provider" min-width="140" />
        <el-table-column prop="credentialName" label="配置" min-width="180" />
        <el-table-column prop="model" label="模型" min-width="180" />
        <el-table-column prop="scenario" label="场景" min-width="120" />
        <el-table-column prop="status" label="状态" width="110">
          <template #default="{ row }">
            <StatusTag :status="row.status" :text="row.status === 'success' ? '成功' : '失败'" />
          </template>
        </el-table-column>
        <el-table-column prop="latency" label="耗时" width="120">
          <template #default="{ row }">{{ row.latency }}ms</template>
        </el-table-column>
        <el-table-column prop="createdAt" label="时间" width="180">
          <template #default="{ row }">{{ formatDate(row.createdAt) }}</template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import StatusTag from '@/components/common/StatusTag.vue'
import { getMonitorOverview } from '@/api/ai/monitor'
import { formatCurrency, formatDate, formatNumber } from '@/utils/format'

const loading = ref(false)
const summary = ref({ totalRequests: 0, totalCost: 0, totalTokens: 0, activeBindings: 0 })
const providerStats = ref([])
const recentLogs = ref([])

const summaryCards = computed(() => [
  { label: '总请求数', value: formatNumber(summary.value.totalRequests) },
  { label: '累计费用', value: formatCurrency(summary.value.totalCost) },
  { label: '累计 Tokens', value: formatNumber(summary.value.totalTokens) },
  { label: '活跃绑定', value: formatNumber(summary.value.activeBindings) },
])

const getProviderRowKey = row => row.credentialId || `${row.providerName}-${row.credentialName}`
const getRecentLogRowKey = row => row.id || `${row.createdAt}-${row.credentialName}-${row.model}-${row.latency}`

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getMonitorOverview()
    summary.value = res.data.summary || summary.value
    providerStats.value = res.data.providers || []
    recentLogs.value = res.data.recentLogs || []
  } catch (error) {
    ElMessage.error('加载 AI 监控数据失败')
  } finally {
    loading.value = false
  }
}

onMounted(fetchData)
</script>

<style scoped>
.stats-row {
  margin-bottom: 16px;
}

.stat-card {
  padding: 20px;
}

.stat-label {
  color: var(--text-secondary);
  font-size: 14px;
}

.stat-value {
  margin-top: 8px;
  font-size: 28px;
  font-weight: 600;
  color: var(--text-primary);
}

.section-title {
  margin: 0 0 16px;
}
</style>
