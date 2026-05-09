<template>
  <div class="chat-view page-container">
    <div class="page-header">
      <h1 class="page-title">AI 测试</h1>
      <div class="page-actions">
        <el-select v-model="selectedCredentialId" placeholder="选择配置" @change="onCredentialChange">
          <el-option
            v-for="credential in credentials"
            :key="credential.id"
            :label="`${credential.name} · ${credential.providerLabel}`"
            :value="credential.id"
          />
        </el-select>
        <el-select v-model="selectedModel" placeholder="选择模型" :disabled="!models.length">
          <el-option v-for="model in models" :key="model.id" :label="model.name" :value="model.name" />
        </el-select>
      </div>
    </div>

    <el-card class="chat-card glass-card">
      <div class="messages" ref="messagesRef">
        <div v-for="msg in messages" :key="msg.id" :class="['message', msg.role]">
          <div class="message-role">{{ msg.role === 'user' ? '用户' : '助手' }}</div>
          <div class="message-content">{{ msg.content }}</div>
          <div class="message-meta" v-if="msg.usage">
            tokens: {{ msg.usage.totalTokens }} | {{ msg.latency }}ms
          </div>
        </div>
      </div>

      <div class="input-area">
        <el-input
          v-model="inputMessage"
          type="textarea"
          :rows="3"
          placeholder="输入消息..."
          @keydown.enter.ctrl="handleSend"
        />
        <el-button type="primary" @click="handleSend" :loading="sending">发送</el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { credentialApi } from '@/api/ai/credential'
import { chatWithProvider } from '@/api/ai/chat'
import { parseErrorMessage } from '@/lib/ai/api'

const messagesRef = ref()
const messages = ref([])
const inputMessage = ref('')
const sending = ref(false)

const credentials = ref([])
const allModels = ref([])
const models = ref([])
const selectedCredentialId = ref('')
const selectedCredential = ref(null)
const selectedModel = ref('')
let messageIdSeed = 0

const createMessage = payload => ({
  id: `msg-${messageIdSeed++}`,
  ...payload,
})

const loadCredentials = async () => {
  try {
    const [credentialRes, modelRes] = await Promise.all([
      credentialApi.list(),
      credentialApi.getModels(),
    ])

    credentials.value = (credentialRes.data || []).filter(credential => credential.hasApiKey)
    allModels.value = modelRes.data || []
    if (credentials.value.length > 0) {
      selectedCredentialId.value = credentials.value[0].id
      await onCredentialChange()
    }
  } catch (error) {
    ElMessage.error('加载配置失败')
  }
}

const onCredentialChange = async () => {
  selectedCredential.value = credentials.value.find(credential => credential.id === selectedCredentialId.value)
  if (!selectedCredential.value) {
    models.value = []
    selectedModel.value = ''
    return
  }

  models.value = allModels.value.filter(model => model.credentialId === selectedCredential.value.id)
  selectedModel.value = models.value[0]?.name || ''
}

const handleSend = async () => {
  if (!inputMessage.value.trim() || !selectedCredential.value || !selectedModel.value) {
    ElMessage.warning('请填写消息并选择配置 / 模型')
    return
  }

  const userContent = inputMessage.value
  messages.value.push(createMessage({ role: 'user', content: userContent }))
  inputMessage.value = ''
  sending.value = true

  try {
    const response = await chatWithProvider({
      credentialId: selectedCredential.value.id,
      model: selectedModel.value,
      messages: messages.value.map(message => ({ role: message.role, content: message.content })),
    })

    messages.value.push(createMessage({
      role: 'assistant',
      content: response.data.content,
      usage: response.data.usage,
      latency: response.data.latency,
    }))

    await nextTick()
    messagesRef.value.scrollTop = messagesRef.value.scrollHeight
  } catch (error) {
    ElMessage.error(parseErrorMessage(error))
  } finally {
    sending.value = false
  }
}

onMounted(loadCredentials)
</script>

<style scoped>
.page-actions {
  display: flex;
  gap: 12px;
}

.page-actions .el-select {
  width: 220px;
}

.messages {
  height: 400px;
  overflow-y: auto;
  padding: 16px;
  background: #f5f5f5;
}

.message {
  margin-bottom: 16px;
}

.message.user {
  text-align: right;
}

.message-role {
  font-size: 12px;
  color: #999;
  margin-bottom: 4px;
}

.message-content {
  display: inline-block;
  padding: 12px 16px;
  border-radius: 8px;
  max-width: 80%;
  white-space: pre-wrap;
}

.message.user .message-content {
  background: #1890ff;
  color: white;
}

.message.assistant .message-content {
  background: white;
  color: #333;
}

.message-meta {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

.input-area {
  display: flex;
  gap: 12px;
  margin-top: 16px;
}
</style>
