<template>
  <Teleport to="body">
    <div v-show="show" class="modal-overlay" @click="handleOverlayClick">
      <div class="modal-card glass-card" @click.stop>
        <div class="modal-header">
          <div>
            <p class="modal-label">{{ labelMap[editMode] }}</p>
            <h2 class="section-title">{{ titleMap[editMode] }}</h2>
          </div>
          <button class="close-btn" type="button" @click="close">×</button>
        </div>

        <div class="modal-content">
          <template v-if="editMode === 'avatar'">
            <div class="avatar-upload-section">
              <div class="avatar-preview" :style="avatarPreviewStyle">
                <span v-if="!avatarPreview">{{ avatarText }}</span>
              </div>
              <div class="avatar-actions">
                <label class="btn btn-secondary upload-btn">
                  <input type="file" accept="image/*" @change="handleAvatarChange" hidden>
                  上传新头像
                </label>
                <p class="avatar-hint">支持 JPG、PNG 格式，建议尺寸 200×200</p>
              </div>
            </div>
          </template>

          <template v-else-if="editMode === 'basic'">
            <div class="form-group">
              <label class="form-label">姓名</label>
              <input v-model="formData.name" type="text" class="input" maxlength="20">
            </div>
            <div class="form-group">
              <label class="form-label">关注学科</label>
              <div class="subject-chips">
                <label v-for="subject in subjectOptions" :key="subject" class="chip-item">
                  <input type="checkbox" :checked="formData.subjectFocus?.includes(subject)" @change="toggleSubject(subject)">
                  <span>{{ subject }}</span>
                </label>
              </div>
            </div>
          </template>

          <template v-else-if="editMode === 'account'">
            <div class="form-group">
              <label class="form-label">手机号</label>
              <input v-model="formData.phone" type="tel" class="input" placeholder="请输入手机号" maxlength="11">
              <span v-if="errors.phone" class="error-text">{{ errors.phone }}</span>
            </div>
            <div class="form-group">
              <label class="form-label">邮箱</label>
              <input v-model="formData.email" type="email" class="input" placeholder="请输入邮箱">
              <span v-if="errors.email" class="error-text">{{ errors.email }}</span>
            </div>
          </template>

          <template v-else-if="editMode === 'notify'">
            <div class="notify-list">
              <div class="notify-item">
                <div class="notify-info">
                  <span class="notify-title">作业提醒</span>
                  <span class="notify-desc">新作业发布时接收通知</span>
                </div>
                <label class="switch">
                  <input type="checkbox" v-model="formData.notifyHomework">
                  <span class="slider"></span>
                </label>
              </div>
              <div class="notify-item">
                <div class="notify-info">
                  <span class="notify-title">成绩报告提醒</span>
                  <span class="notify-desc">新报告生成时接收通知</span>
                </div>
                <label class="switch">
                  <input type="checkbox" v-model="formData.notifyReport">
                  <span class="slider"></span>
                </label>
              </div>
              <div class="notify-item">
                <div class="notify-info">
                  <span class="notify-title">复盘提醒</span>
                  <span class="notify-desc">错题需要复盘时接收提醒</span>
                </div>
                <label class="switch">
                  <input type="checkbox" v-model="formData.notifyReview">
                  <span class="slider"></span>
                </label>
              </div>
              <div class="notify-item">
                <div class="notify-info">
                  <span class="notify-title">系统公告</span>
                  <span class="notify-desc">接收系统重要通知</span>
                </div>
                <label class="switch">
                  <input type="checkbox" v-model="formData.notifySystem">
                  <span class="slider"></span>
                </label>
              </div>
            </div>
          </template>

          <template v-else-if="editMode === 'learning'">
            <div class="form-group">
              <label class="form-label">目标学科</label>
              <select v-model="formData.targetSubject" class="input select">
                <option value="">请选择</option>
                <option v-for="s in subjectOptions" :key="s" :value="s">{{ s }}</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">擅长题型</label>
              <div class="strength-chips">
                <label v-for="type in questionTypeOptions" :key="type" class="chip-item">
                  <input type="checkbox" :checked="formData.strengthTypes?.includes(type)" @change="toggleStrengthType(type)">
                  <span>{{ type }}</span>
                </label>
              </div>
            </div>
          </template>
        </div>

        <div class="modal-footer">
          <button class="btn btn-secondary" type="button" @click="close">取消</button>
          <button class="btn btn-primary" type="button" @click="handleSave" :disabled="saving">
            <span v-if="saving">保存中...</span>
            <span v-else>保存</span>
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  show: Boolean,
  editMode: String,
  profile: Object
})

const emit = defineEmits(['close', 'save'])

const labelMap = {
  avatar: '头像设置',
  basic: '基本信息',
  account: '账号信息',
  notify: '通知偏好',
  learning: '学习偏好'
}

const titleMap = {
  avatar: '修改头像',
  basic: '编辑基本信息',
  account: '编辑账号信息',
  notify: '编辑通知偏好',
  learning: '编辑学习偏好'
}

const subjectOptions = ['语文', '数学', '英语', '物理', '化学', '生物', '历史', '地理', '政治']

const questionTypeOptions = ['选择题', '填空题', '解答题', '证明题', '计算题', '应用题']

const formData = ref({})
const errors = ref({})
const avatarPreview = ref('')
const saving = ref(false)

const avatarText = computed(() => {
  return formData.value?.name?.charAt(0) || '学'
})

const avatarPreviewStyle = computed(() => {
  if (avatarPreview.value) {
    return { backgroundImage: `url(${avatarPreview.value})`, backgroundSize: 'cover', backgroundPosition: 'center' }
  }
  const colors = [
    'linear-gradient(135deg, #667eea, #764ba2)',
    'linear-gradient(135deg, #f093fb, #f5576c)',
    'linear-gradient(135deg, #4facfe, #00f2fe)',
    'linear-gradient(135deg, #43e97b, #38f9d7)',
    'linear-gradient(135deg, #fa709a, #fee140)'
  ]
  const index = formData.value?.name?.charCodeAt(0) % colors.length || 0
  return { background: colors[index] }
})

const createFormState = (mode, profile = {}) => {
  if (!profile) return {}

  if (mode === 'avatar') {
    return {
      name: profile.name || '',
      avatar: profile.avatar || ''
    }
  }

  if (mode === 'basic') {
    return {
      name: profile.name || '',
      subjectFocus: Array.isArray(profile.subjectFocus)
        ? [...profile.subjectFocus]
        : String(profile.subjectFocus || '').split('、').filter(Boolean)
    }
  }

  if (mode === 'account') {
    return {
      phone: profile.phone || '',
      email: profile.email || ''
    }
  }

  if (mode === 'notify') {
    return {
      notifyHomework: Boolean(profile.notifyHomework),
      notifyReport: Boolean(profile.notifyReport),
      notifyReview: Boolean(profile.notifyReview),
      notifySystem: Boolean(profile.notifySystem)
    }
  }

  if (mode === 'learning') {
    return {
      targetSubject: profile.targetSubject || '',
      strengthTypes: Array.isArray(profile.strengthTypes)
        ? [...profile.strengthTypes]
        : String(profile.strengthTypes || '').split('、').filter(Boolean)
    }
  }

  return { ...profile }
}

watch(() => props.show, (newVal) => {
  if (newVal && props.profile) {
    formData.value = createFormState(props.editMode, props.profile)
    avatarPreview.value = ''
    errors.value = {}
  }
})

watch(() => props.editMode, mode => {
  if (props.show && props.profile) {
    formData.value = createFormState(mode, props.profile)
    avatarPreview.value = ''
    errors.value = {}
  }
})

const handleAvatarChange = (e) => {
  const file = e.target.files[0]
  if (file) {
    if (file.size > 2 * 1024 * 1024) {
      alert('图片大小不能超过 2MB')
      return
    }
    const reader = new FileReader()
    reader.onload = (e) => {
      avatarPreview.value = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const toggleSubject = (subject) => {
  if (!formData.value.subjectFocus) {
    formData.value.subjectFocus = []
  }
  const idx = formData.value.subjectFocus.indexOf(subject)
  if (idx > -1) {
    formData.value.subjectFocus.splice(idx, 1)
  } else {
    formData.value.subjectFocus.push(subject)
  }
}

const toggleStrengthType = (type) => {
  if (!formData.value.strengthTypes) {
    formData.value.strengthTypes = []
  }
  const idx = formData.value.strengthTypes.indexOf(type)
  if (idx > -1) {
    formData.value.strengthTypes.splice(idx, 1)
  } else {
    formData.value.strengthTypes.push(type)
  }
}

const validate = () => {
  errors.value = {}

  if (props.editMode === 'account') {
    if (formData.value.phone && !/^1\d{10}$/.test(formData.value.phone)) {
      errors.value.phone = '请输入有效的11位手机号'
      return false
    }
    if (formData.value.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.value.email)) {
      errors.value.email = '请输入有效的邮箱地址'
      return false
    }
  }

    return true
}

const handleOverlayClick = () => {
  close()
}

const close = () => {
  emit('close')
}

const handleSave = async () => {
  if (!validate()) return

  saving.value = true
  try {
    const data = { ...formData.value }
    if (avatarPreview.value && props.editMode === 'avatar') {
      data.avatar = avatarPreview.value
    }
    emit('save', data)
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-lg);
  background: rgba(44, 62, 80, 0.24);
  z-index: 1000;
}

.modal-card {
  width: min(480px, 100%);
  max-height: 80vh;
  overflow-y: auto;
  padding: var(--space-xl);
}

.modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-lg);
  margin-bottom: var(--space-lg);
}

.modal-label {
  display: block;
  font-size: 12px;
  color: var(--text-muted);
  margin-bottom: var(--space-xs);
}

.close-btn {
  border: none;
  background: transparent;
  font-size: 28px;
  line-height: 1;
  color: var(--text-secondary);
  cursor: pointer;
}

.close-btn:hover {
  color: var(--text-primary);
}

.modal-content {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-sm);
  padding-top: var(--space-lg);
  margin-top: var(--space-lg);
  border-top: 1px solid var(--glass-border);
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.form-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
}

.input {
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-sm);
  background: var(--bg-white);
  font-size: 14px;
}

.input:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(93, 156, 236, 0.1);
}

.select {
  cursor: pointer;
}

.error-text {
  font-size: 12px;
  color: #e74c3c;
}

.avatar-upload-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-lg);
  padding: var(--space-md) 0;
}

.avatar-preview {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 36px;
  font-weight: 700;
}

.avatar-actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-sm);
}

.upload-btn {
  cursor: pointer;
}

.avatar-hint {
  font-size: 12px;
  color: var(--text-muted);
  text-align: center;
}

.chip-item,
.strength-item {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  cursor: pointer;
  font-size: 14px;
  color: var(--text-primary);
}

.chip-item input,
.strength-item input {
  accent-color: var(--primary);
}

.subject-chips,
.strength-chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}

.chip-item,
.strength-item {
  padding: var(--space-xs) var(--space-md);
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  border-radius: 20px;
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.chip-item:has(input:checked),
.strength-item:has(input:checked) {
  background: rgba(93, 156, 236, 0.15);
  border-color: var(--primary);
  color: var(--primary);
}

.notify-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.notify-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-md);
  background: var(--glass-bg);
  border-radius: var(--radius-md);
}

.notify-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.notify-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.notify-desc {
  font-size: 12px;
  color: var(--text-muted);
}

.switch {
  position: relative;
  width: 44px;
  height: 24px;
  flex-shrink: 0;
}

.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  inset: 0;
  background: #ccc;
  border-radius: 24px;
  transition: 0.3s;
}

.slider::before {
  content: "";
  position: absolute;
  width: 18px;
  height: 18px;
  left: 3px;
  bottom: 3px;
  background: white;
  border-radius: 50%;
  transition: 0.3s;
}

input:checked + .slider {
  background: var(--primary);
}

input:checked + .slider::before {
  transform: translateX(20px);
}

.btn {
  padding: var(--space-sm) var(--space-lg);
  border-radius: var(--radius-sm);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease, opacity 0.2s ease;
  border: none;
}

.btn-primary {
  background: var(--primary);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: var(--primary-dark);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-secondary {
  background: transparent;
  color: var(--text-secondary);
  border: 1px solid var(--glass-border);
}

.btn-secondary:hover {
  background: var(--glass-bg);
  color: var(--text-primary);
}
</style>
