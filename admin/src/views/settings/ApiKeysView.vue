<template>
  <div class="page-container api-keys-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">API Keys</h1>
        <p class="page-subtitle">为每个 Provider 单独添加配置，只保留名称、API Key 和可选的 Base URL 覆盖。</p>
      </div>
    </div>

    <div class="provider-grid">
      <el-card v-for="provider in sortedProviders" :key="provider.provider" class="provider-card glass-card">
        <template #header>
          <div class="provider-card-header">
            <div>
              <div class="provider-title-row">
                <h3>{{ provider.label }}</h3>
                <el-tag :type="credentialsByProvider[provider.provider]?.length ? 'success' : 'info'">
                  {{ credentialsByProvider[provider.provider]?.length ? `${credentialsByProvider[provider.provider].length} 个配置` : '未配置' }}
                </el-tag>
              </div>
            </div>
            <el-button type="primary" link @click="openCreate(provider.provider)">
              新增配置
            </el-button>
          </div>
        </template>

        <el-empty v-if="!(credentialsByProvider[provider.provider] || []).length" description="该 Provider 暂无凭证配置" />

        <div v-for="credential in credentialsByProvider[provider.provider] || []" :key="credential.id" class="credential-item">
          <div class="credential-main">
            <div>
              <div class="credential-title-row">
                <div class="credential-name">{{ credential.name }}</div>
                <el-tag v-if="credential.hasApiKey" size="small" type="success">Key 已配置</el-tag>
              </div>
              <div class="credential-meta">
                <span>{{ credential.baseUrl || '未设置 Base URL' }}</span>
                <span>模型 {{ credential.modelCount }}</span>
              </div>
            </div>
            <div class="credential-actions">
              <el-button size="small" @click="handleTest(credential)" :loading="testingId === credential.id">测试连接</el-button>
              <el-button size="small" @click="openDiscover(credential)">发现模型</el-button>
              <el-button size="small" @click="openEdit(credential)">编辑</el-button>
              <el-button size="small" type="danger" plain @click="handleDelete(credential)">删除</el-button>
            </div>
          </div>

          <div v-if="(modelsByCredentialId[credential.id] || []).length" class="linked-models">
            <div class="linked-model-title">已注册模型</div>
            <div class="linked-model-list">
              <el-tag v-for="model in modelsByCredentialId[credential.id] || []" :key="model.id" size="small" effect="plain">
                {{ model.name }} · {{ modalityLabel(model.type) }}
              </el-tag>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <el-dialog v-model="formVisible" :title="editingCredential ? '编辑配置' : '新增配置'" width="640px">
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="120px">
        <el-form-item label="Provider">
          <el-input :model-value="providerLabel(form.provider)" disabled />
        </el-form-item>
        <el-form-item label="配置名称" prop="name">
          <el-input v-model="form.name" placeholder="此配置的描述性名称（例如：生产环境、开发环境）" />
        </el-form-item>
        <el-form-item label="API Key" prop="apiKey">
          <el-input v-model="form.apiKey" type="password" show-password :placeholder="editingCredential ? '留空表示不变' : '请输入 API Key'" />
        </el-form-item>
        <el-form-item label="基础 URL" prop="baseUrl">
          <el-input v-model="form.baseUrl" placeholder="仅在需要覆盖提供商默认 API 端点时更改此项。" />
          <div class="field-help">仅在需要覆盖提供商默认 API 端点时更改此项。</div>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" :loading="formSaving" @click="submitForm">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="discoverVisible" title="发现并注册模型" width="720px">
      <div v-if="discoverCredential" class="discover-header">
        <div>
          <div class="credential-name">{{ discoverCredential.name }}</div>
          <div class="credential-meta">{{ providerLabel(discoverCredential.provider) }}</div>
        </div>
        <el-select v-model="discoverType" placeholder="模型类型" style="width: 180px">
          <el-option v-for="type in discoverCredential.modalities" :key="type" :label="modalityLabel(type)" :value="type" />
        </el-select>
      </div>

      <el-alert
        v-if="discoverWarning"
        :title="discoverWarning"
        type="warning"
        :closable="false"
        show-icon
        class="mb-16"
      />

      <el-tag v-if="discoverSource" size="small" class="mb-16" :type="discoverSource === 'live' ? 'success' : 'warning'">
        {{ discoverSource === 'live' ? '实时抓取结果' : '预置模型回退结果' }}
      </el-tag>

      <el-input v-model="discoverSearchInput" placeholder="搜索或手动添加模型名" clearable class="mb-16" />

      <el-checkbox-group v-model="selectedDiscoveredModels" class="discover-list">
        <el-checkbox v-for="item in filteredDiscoveredModels" :key="item.name" :label="item.name">
          {{ item.name }}
          <span v-if="item.description && item.description !== item.name" class="discover-desc">({{ item.description }})</span>
        </el-checkbox>
      </el-checkbox-group>

      <el-empty v-if="!filteredDiscoveredModels.length && !discoverSearch.trim()" description="暂无可发现模型" />

      <el-checkbox v-if="customModelVisible" v-model="customModelEnabled" class="custom-model-check">
        注册自定义模型：{{ discoverSearch.trim() }}
      </el-checkbox>

      <template #footer>
        <el-button @click="discoverVisible = false">取消</el-button>
        <el-button type="primary" :loading="discoverSaving" :disabled="registerCount === 0" @click="submitDiscover">
          注册模型（{{ registerCount }}）
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { credentialApi } from '@/api/ai/credential'

const providerCatalog = ref([])
const credentials = ref([])
const models = ref([])
const formVisible = ref(false)
const formSaving = ref(false)
const formRef = ref()
const editingCredential = ref(null)
const testingId = ref('')
const discoverVisible = ref(false)
const discoverCredential = ref(null)
const discoveredModels = ref([])
const selectedDiscoveredModels = ref([])
const customModelEnabled = ref(false)
const discoverSearch = ref('')
const discoverSearchInput = ref('')
const discoverType = ref('language')
const discoverSaving = ref(false)
const discoverWarning = ref('')
const discoverSource = ref('')

let discoverSearchTimer = null

const form = reactive({
  provider: 'openai',
  name: '',
  apiKey: '',
  baseUrl: '',
})

const formRules = {
  name: [{ required: true, message: '请输入配置名称', trigger: 'blur' }],
  apiKey: [{
    validator: (_rule, value, callback) => {
      if (!editingCredential.value && !String(value || '').trim()) {
        callback(new Error('请输入 API Key'))
        return
      }
      callback()
    },
    trigger: 'blur',
  }],
}

const providerMap = computed(() => Object.fromEntries(providerCatalog.value.map(item => [item.provider, item])))

const credentialsByProvider = computed(() => credentials.value.reduce((acc, item) => {
  acc[item.provider] = acc[item.provider] || []
  acc[item.provider].push(item)
  return acc
}, {}))

const modelsByCredentialId = computed(() => models.value.reduce((acc, item) => {
  acc[item.credentialId] = acc[item.credentialId] || []
  acc[item.credentialId].push(item)
  return acc
}, {}))

const sortedProviders = computed(() => [...providerCatalog.value].sort((a, b) => a.label.localeCompare(b.label, 'zh-CN')))

const filteredDiscoveredModels = computed(() => {
  const keyword = discoverSearch.value.trim().toLowerCase()
  if (!keyword) return discoveredModels.value
  return discoveredModels.value.filter(item => item.name.toLowerCase().includes(keyword))
})

const customModelVisible = computed(() => {
  const keyword = discoverSearch.value.trim().toLowerCase()
  if (!keyword) return false
  return !discoveredModels.value.some(item => item.name.toLowerCase() === keyword)
})

const registerCount = computed(() => selectedDiscoveredModels.value.length + (customModelEnabled.value && customModelVisible.value ? 1 : 0))

const providerLabel = provider => providerMap.value[provider]?.label || provider

const openDiscoverDialog = (credential, discovery = {}) => {
  discoverCredential.value = credential
  discoverType.value = credential.modalities[0] || 'language'
  discoverSearch.value = ''
  discoverSearchInput.value = ''
  selectedDiscoveredModels.value = []
  customModelEnabled.value = false
  discoverVisible.value = true
  discoveredModels.value = discovery.discovered || []
  discoverWarning.value = discovery.warning || ''
  discoverSource.value = discovery.source || ''
}

const modalityLabel = modality => {
  const labels = {
    language: 'Language',
    embedding: 'Embedding',
    text_to_speech: 'TTS',
    speech_to_text: 'STT',
  }
  return labels[modality] || modality
}

const resetForm = provider => {
  const defaults = providerMap.value[provider]?.defaults || {}
  Object.assign(form, {
    provider,
    name: '',
    apiKey: '',
    baseUrl: defaults.baseUrl || '',
  })
}

const loadPageData = async () => {
  const [providerRes, credentialsRes, modelRes] = await Promise.all([
    credentialApi.getProviders(),
    credentialApi.list(),
    credentialApi.getModels(),
  ])

  providerCatalog.value = providerRes.data || []
  credentials.value = credentialsRes.data || []
  models.value = modelRes.data || []
}

const openCreate = provider => {
  editingCredential.value = null
  resetForm(provider)
  formVisible.value = true
}

const openEdit = credential => {
  editingCredential.value = credential
  Object.assign(form, {
    provider: credential.provider,
    name: credential.name,
    apiKey: '',
    baseUrl: credential.baseUrl || '',
  })
  formVisible.value = true
}

const submitForm = async () => {
  await formRef.value.validate()
  formSaving.value = true
  try {
    const payload = {
      provider: form.provider,
      name: form.name,
      apiKey: form.apiKey || undefined,
      baseUrl: form.baseUrl || undefined,
    }

    if (editingCredential.value) {
      const res = await credentialApi.update(editingCredential.value.id, payload)
      await loadPageData()
      const updatedCredential = res.data
      ElMessage.success('配置已保存')
      formVisible.value = false
      openDiscoverDialog(updatedCredential, updatedCredential.discovery || {})
    } else {
      const res = await credentialApi.create(payload)
      await loadPageData()
      const createdCredential = res.data
      ElMessage.success('配置已保存，已自动抓取可用模型')
      formVisible.value = false
      openDiscoverDialog(createdCredential, createdCredential.discovery || {})
    }
  } catch (error) {
    ElMessage.error(error.message || '保存失败')
  } finally {
    formSaving.value = false
  }
}

const handleTest = async credential => {
  testingId.value = credential.id
  try {
    const res = await credentialApi.test(credential.id)
    ElMessage.success(res.message || res.data?.message || '测试成功')
  } catch (error) {
    ElMessage.error(error.message || '连接测试失败')
  } finally {
    testingId.value = ''
  }
}

const handleDelete = async credential => {
  try {
    await ElMessageBox.confirm(`确定删除配置「${credential.name}」吗？若其下已挂模型，需要一并删除。`, '提示', { type: 'warning' })
    await credentialApi.delete(credential.id, { deleteModels: true })
    ElMessage.success('配置已删除')
    await loadPageData()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '删除失败')
    }
  }
}

const openDiscover = async credential => {
  openDiscoverDialog(credential)
  try {
    const res = await credentialApi.discover(credential.id)
    discoveredModels.value = res.data?.discovered || []
    discoverWarning.value = res.data?.warning || ''
    discoverSource.value = res.data?.source || ''
  } catch (error) {
    discoveredModels.value = []
    discoverWarning.value = ''
    discoverSource.value = ''
    ElMessage.error(error.message || '发现模型失败')
  }
}

const submitDiscover = async () => {
  if (!discoverCredential.value) return
  discoverSaving.value = true
  try {
    const modelsToRegister = selectedDiscoveredModels.value.map(name => ({
      name,
      provider: discoverCredential.value.provider,
      modelType: discoverType.value,
    }))

    if (customModelEnabled.value && customModelVisible.value) {
      modelsToRegister.push({
        name: discoverSearch.value.trim(),
        provider: discoverCredential.value.provider,
        modelType: discoverType.value,
      })
    }

    const res = await credentialApi.registerModels(discoverCredential.value.id, modelsToRegister)
    ElMessage.success(`模型注册完成：新增 ${res.data.created} 个，已有 ${res.data.existing} 个`)
    discoverVisible.value = false
    await loadPageData()
  } catch (error) {
    ElMessage.error(error.message || '注册模型失败')
  } finally {
    discoverSaving.value = false
  }
}

onMounted(async () => {
  try {
    await loadPageData()
  } catch (error) {
    ElMessage.error(error.message || '加载 API 配置失败')
  }
})

watch(discoverSearchInput, value => {
  if (discoverSearchTimer) {
    clearTimeout(discoverSearchTimer)
  }

  discoverSearchTimer = setTimeout(() => {
    discoverSearch.value = value
  }, 180)
})

onBeforeUnmount(() => {
  if (discoverSearchTimer) {
    clearTimeout(discoverSearchTimer)
  }
})
</script>

<style scoped>
.api-keys-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.page-subtitle {
  margin: 8px 0 0;
  color: var(--text-secondary);
}

.mb-16 {
  margin-bottom: 16px;
}

.provider-card-header h3 {
  margin: 0;
}

.provider-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(360px, 1fr));
  gap: 16px;
}

.provider-card-header,
.provider-title-row,
.credential-title-row,
.credential-main,
.discover-header {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.provider-title-row,
.credential-title-row {
  align-items: center;
}

.provider-modalities,
.linked-model-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.credential-item {
  border: 1px solid var(--el-border-color-light);
  border-radius: 12px;
  padding: 14px;
  margin-bottom: 12px;
}

.credential-item:last-child {
  margin-bottom: 0;
}

.credential-main {
  align-items: flex-start;
}

.credential-name {
  font-weight: 600;
}

.credential-meta,
.discover-desc,
.field-help {
  color: var(--text-secondary);
  font-size: 12px;
}

.field-help {
  margin-top: 6px;
  line-height: 1.4;
}

.credential-meta {
  display: flex;
  gap: 12px;
  margin-top: 6px;
  flex-wrap: wrap;
}

.credential-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-end;
}

.linked-models {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed var(--el-border-color);
}

.linked-model-title {
  font-size: 12px;
  color: var(--text-secondary);
}

.discover-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 300px;
  overflow-y: auto;
}

.custom-model-check {
  margin-top: 16px;
}

@media (max-width: 768px) {
  .provider-card-header,
  .credential-main,
  .discover-header {
    flex-direction: column;
    align-items: stretch;
  }

  .credential-actions {
    justify-content: flex-start;
  }
}
</style>
