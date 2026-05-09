<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">Prompt 模板</h1>
      <el-button type="primary" @click="openCreateDialog">
        <el-icon><Plus /></el-icon>
        新增模板
      </el-button>
    </div>

    <div class="content-card">
      <SearchFilter :model-value="searchForm" @search="handleSearch" @reset="handleReset">
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="模板名称 / code / 内容" clearable />
        </el-form-item>
        <el-form-item label="场景">
          <el-input v-model="searchForm.scenario" placeholder="如：课堂互动" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable>
            <el-option label="启用" value="active" />
            <el-option label="草稿" value="draft" />
            <el-option label="归档" value="archived" />
          </el-select>
        </el-form-item>
      </SearchFilter>

      <el-table :data="tableData" row-key="id" v-loading="loading" stripe>
        <el-table-column prop="name" label="模板名称" min-width="180" />
        <el-table-column prop="code" label="Code" min-width="160" />
        <el-table-column prop="scenario" label="适用场景" min-width="140" />
        <el-table-column prop="content" label="模板内容" min-width="320" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="110">
          <template #default="{ row }">
            <StatusTag :status="row.status" :text="statusTextMap[row.status] || row.status" />
          </template>
        </el-table-column>
        <el-table-column prop="updatedAt" label="更新时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.updatedAt) }}
          </template>
        </el-table-column>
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
        <el-form-item label="模板名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入模板名称" />
        </el-form-item>
        <el-form-item label="Code" prop="code">
          <el-input v-model="form.code" placeholder="请输入唯一 code" :disabled="Boolean(form.id)" />
        </el-form-item>
        <el-form-item label="适用场景" prop="scenario">
          <el-input v-model="form.scenario" placeholder="例如：课堂互动" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio label="active">启用</el-radio>
            <el-radio label="draft">草稿</el-radio>
            <el-radio label="archived">归档</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="模板内容" prop="content">
          <el-input v-model="form.content" type="textarea" :rows="8" placeholder="请输入 Prompt 内容" />
        </el-form-item>
      </el-form>
    </ConfirmDialog>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import SearchFilter from '@/components/common/SearchFilter.vue'
import StatusTag from '@/components/common/StatusTag.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import { promptApi } from '@/api/ai/prompt'
import { formatDate } from '@/utils/format'

const loading = ref(false)
const saving = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('新增模板')
const formRef = ref(null)
const tableData = ref([])

const statusTextMap = {
  active: '启用',
  draft: '草稿',
  archived: '归档',
}

const searchForm = reactive({
  keyword: '',
  scenario: '',
  status: '',
})

const form = reactive({
  id: null,
  name: '',
  code: '',
  scenario: '',
  content: '',
  status: 'draft',
})

const rules = {
  name: [{ required: true, message: '请输入模板名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入唯一 code', trigger: 'blur' }],
  content: [{ required: true, message: '请输入模板内容', trigger: 'blur' }],
}

const resetForm = () => {
  Object.assign(form, {
    id: null,
    name: '',
    code: '',
    scenario: '',
    content: '',
    status: 'draft',
  })
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await promptApi.list(searchForm)
    tableData.value = res.data.list || []
  } catch (error) {
    ElMessage.error('加载 Prompt 模板失败')
  } finally {
    loading.value = false
  }
}

const openCreateDialog = () => {
  resetForm()
  dialogTitle.value = '新增模板'
  dialogVisible.value = true
}

const handleEdit = row => {
  Object.assign(form, row)
  dialogTitle.value = `编辑模板 - ${row.name}`
  dialogVisible.value = true
}

const handleDelete = async row => {
  try {
    await ElMessageBox.confirm(`确定删除模板「${row.name}」吗？`, '提示', { type: 'warning' })
    await promptApi.delete(row.id)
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
  Object.assign(searchForm, { keyword: '', scenario: '', status: '' })
  fetchData()
}

const handleSubmit = async () => {
  await formRef.value.validate()
  saving.value = true
  try {
    if (form.id) {
      await promptApi.update(form.id, { ...form })
      ElMessage.success('更新成功')
    } else {
      await promptApi.create({ ...form })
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

onMounted(fetchData)
</script>
