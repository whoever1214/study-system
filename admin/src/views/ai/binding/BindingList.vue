<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">场景绑定</h1>
      <el-button type="primary" @click="openCreateDialog">
        <el-icon><Plus /></el-icon>
        新增绑定
      </el-button>
    </div>

    <div class="content-card">
      <SearchFilter :model-value="searchForm" @search="handleSearch" @reset="handleReset">
        <el-form-item label="场景">
          <el-input v-model="searchForm.scenario" placeholder="请输入业务场景" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable>
            <el-option label="启用" value="active" />
            <el-option label="禁用" value="disabled" />
          </el-select>
        </el-form-item>
      </SearchFilter>

      <el-table :data="tableData" :row-key="getBindingRowKey" v-loading="loading" stripe>
        <el-table-column prop="scenario" label="业务场景" min-width="160" />
        <el-table-column prop="promptName" label="Prompt 模板" min-width="180" />
        <el-table-column prop="providerName" label="Provider" min-width="160" />
        <el-table-column prop="credentialName" label="配置" min-width="180" />
        <el-table-column prop="model" label="模型" min-width="220" />
        <el-table-column prop="status" label="状态" width="110">
          <template #default="{ row }">
            <StatusTag :status="row.status" :text="row.status === 'active' ? '启用' : '禁用'" />
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" min-width="220" show-overflow-tooltip />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <ConfirmDialog
      v-model="dialogVisible"
      :title="dialogTitle"
      :loading="saving"
      width="720px"
      @confirm="handleSubmit"
      @cancel="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="110px">
        <el-form-item label="业务场景" prop="scenario">
          <el-input v-model="form.scenario" placeholder="如：课堂互动" />
        </el-form-item>
        <el-form-item label="Prompt 模板" prop="promptId">
          <el-select v-model="form.promptId" placeholder="请选择模板" style="width: 100%">
            <el-option v-for="item in prompts" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="配置" prop="credentialId">
          <el-select v-model="form.credentialId" placeholder="请选择配置" style="width: 100%" @change="handleCredentialChange">
            <el-option
              v-for="item in credentials"
              :key="item.id"
              :label="`${item.name} · ${item.providerLabel}`"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="模型" prop="model">
          <el-select v-model="form.model" placeholder="请选择模型" style="width: 100%">
            <el-option v-for="item in models" :key="item.id" :label="item.name" :value="item.name" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio label="active">启用</el-radio>
            <el-radio label="disabled">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="4" placeholder="可选备注" />
        </el-form-item>
      </el-form>
    </ConfirmDialog>
  </div>
</template>

<script setup>
import { computed, reactive, ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import SearchFilter from '@/components/common/SearchFilter.vue'
import StatusTag from '@/components/common/StatusTag.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import { bindingApi } from '@/api/ai/binding'
import { promptApi } from '@/api/ai/prompt'
import { credentialApi } from '@/api/ai/credential'

const loading = ref(false)
const saving = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('新增绑定')
const formRef = ref(null)
const tableData = ref([])
const prompts = ref([])
const credentials = ref([])
const allModels = ref([])

const searchForm = reactive({
  scenario: '',
  status: '',
})

const form = reactive({
  id: null,
  scenario: '',
  promptId: null,
  credentialId: '',
  model: '',
  status: 'active',
  remark: '',
})

const rules = {
  scenario: [{ required: true, message: '请输入业务场景', trigger: 'blur' }],
  promptId: [{ required: true, message: '请选择 Prompt 模板', trigger: 'change' }],
  credentialId: [{ required: true, message: '请选择配置', trigger: 'change' }],
  model: [{ required: true, message: '请选择模型', trigger: 'change' }],
}

const modelsByCredentialId = computed(() => allModels.value.reduce((acc, item) => {
  acc[item.credentialId] = acc[item.credentialId] || []
  acc[item.credentialId].push(item)
  return acc
}, {}))

const models = computed(() => modelsByCredentialId.value[form.credentialId] || [])

const getBindingRowKey = row => row.id || `${row.scenario}-${row.credentialId}-${row.model}`

const resetForm = () => {
  Object.assign(form, {
    id: null,
    scenario: '',
    promptId: null,
    credentialId: '',
    model: '',
    status: 'active',
    remark: '',
  })
}

const loadDependencies = async () => {
  const [promptRes, credentialRes, modelRes] = await Promise.all([
    promptApi.list(),
    credentialApi.list(),
    credentialApi.getModels(),
  ])
  prompts.value = promptRes.data.list || []
  credentials.value = credentialRes.data || []
  allModels.value = modelRes.data || []
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await bindingApi.list(searchForm)
    tableData.value = res.data.list || []
  } catch (error) {
    ElMessage.error('加载绑定列表失败')
  } finally {
    loading.value = false
  }
}

const handleCredentialChange = credentialId => {
  if (!credentialId) {
    form.model = ''
    return
  }

  const nextModels = modelsByCredentialId.value[credentialId] || []
  if (!nextModels.some(item => item.name === form.model)) {
    form.model = nextModels[0]?.name || ''
  }
}

const openCreateDialog = () => {
  resetForm()
  dialogTitle.value = '新增绑定'
  dialogVisible.value = true
}

const handleEdit = async row => {
  resetForm()
  Object.assign(form, {
    id: row.id,
    scenario: row.scenario,
    promptId: row.promptId,
    credentialId: row.credentialId,
    model: row.model,
    status: row.status,
    remark: row.remark,
  })
  dialogTitle.value = `编辑绑定 - ${row.scenario}`
  dialogVisible.value = true
  handleCredentialChange(row.credentialId)
}

const handleDelete = async row => {
  try {
    await ElMessageBox.confirm(`确定删除场景「${row.scenario}」的绑定吗？`, '提示', { type: 'warning' })
    await bindingApi.delete(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleSearch = values => {
  Object.assign(searchForm, values)
  fetchData()
}

const handleReset = () => {
  Object.assign(searchForm, { scenario: '', status: '' })
  fetchData()
}

const handleSubmit = async () => {
  await formRef.value.validate()
  saving.value = true
  try {
    const payload = { ...form }
    if (form.id) {
      await bindingApi.update(form.id, payload)
      ElMessage.success('更新成功')
    } else {
      await bindingApi.create(payload)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    resetForm()
    fetchData()
  } catch (error) {
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  await loadDependencies()
  fetchData()
})
</script>
