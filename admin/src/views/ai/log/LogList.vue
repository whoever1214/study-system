<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">调用日志</h1>
    </div>

    <div class="content-card">
      <SearchFilter :model-value="searchForm" @search="handleSearch" @reset="handleReset">
        <el-form-item label="配置">
          <el-select v-model="searchForm.credentialId" placeholder="全部配置" clearable>
            <el-option v-for="item in credentials" :key="item.id" :label="`${item.name} · ${item.providerLabel}`" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable>
            <el-option label="成功" value="success" />
            <el-option label="失败" value="error" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="Provider / 模型 / 内容片段" clearable />
        </el-form-item>
      </SearchFilter>

      <el-table :data="tableData" :row-key="getLogRowKey" v-loading="loading" stripe>
        <el-table-column prop="providerName" label="Provider" min-width="140" />
        <el-table-column prop="credentialName" label="配置" min-width="180" />
        <el-table-column prop="model" label="模型" min-width="200" />
        <el-table-column prop="scenario" label="场景" min-width="120" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <StatusTag :status="row.status" :text="row.status === 'success' ? '成功' : '失败'" />
          </template>
        </el-table-column>
        <el-table-column prop="latency" label="耗时" width="100">
          <template #default="{ row }">{{ row.latency }}ms</template>
        </el-table-column>
        <el-table-column prop="totalTokens" label="Tokens" width="120">
          <template #default="{ row }">{{ formatNumber(row.totalTokens) }}</template>
        </el-table-column>
        <el-table-column prop="cost" label="费用" width="110">
          <template #default="{ row }">{{ formatCurrency(row.cost) }}</template>
        </el-table-column>
        <el-table-column prop="requestPreview" label="请求摘要" min-width="220" show-overflow-tooltip />
        <el-table-column prop="responsePreview" label="响应摘要" min-width="220" show-overflow-tooltip />
        <el-table-column prop="createdAt" label="时间" width="180">
          <template #default="{ row }">{{ formatDate(row.createdAt) }}</template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import SearchFilter from '@/components/common/SearchFilter.vue'
import StatusTag from '@/components/common/StatusTag.vue'
import { getAiLogList } from '@/api/ai/log'
import { credentialApi } from '@/api/ai/credential'
import { formatCurrency, formatDate, formatNumber } from '@/utils/format'

const loading = ref(false)
const tableData = ref([])
const credentials = ref([])

const searchForm = reactive({
  credentialId: '',
  status: '',
  keyword: '',
})

const getLogRowKey = row => row.id || `${row.createdAt}-${row.credentialId || row.credentialName}-${row.model}-${row.latency}`

const loadCredentials = async () => {
  try {
    const res = await credentialApi.list()
    credentials.value = res.data || []
  } catch (error) {
    credentials.value = []
    ElMessage.error('加载配置失败')
  }
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getAiLogList(searchForm)
    tableData.value = res.data.list || []
  } catch (error) {
    ElMessage.error('加载调用日志失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = values => {
  Object.assign(searchForm, values)
  fetchData()
}

const handleReset = () => {
  Object.assign(searchForm, { credentialId: '', status: '', keyword: '' })
  fetchData()
}

onMounted(async () => {
  await loadCredentials()
  fetchData()
})
</script>
