<template>
  <div class="page-container">
    <AppNavBar />
    <section class="section" v-if="!loading && !error">
      <div class="page-header">
        <div>
          <h1 class="page-title">个人中心</h1>
          <p class="text-secondary">管理你的账号信息、通知偏好与学习设置。</p>
        </div>
      </div>

      <!-- 加载状态 -->
      <div v-if="submitSuccess" class="feedback-banner success mt-lg">
        <span class="feedback-icon">✓</span>
        <p class="feedback-text">{{ submitSuccess }}</p>
      </div>

      <div v-if="submitError" class="feedback-banner error mt-lg">
        <span class="feedback-icon">!</span>
        <p class="feedback-text">{{ submitError }}</p>
      </div>

      <!-- 个人信息卡片 -->
      <div class="grid grid-3 mt-lg">
        <DataCard class="profile-card">
          <div class="profile-summary">
            <div class="avatar-wrapper">
              <div class="avatar-circle" :style="avatarStyle">{{ avatarText }}</div>
              <button class="avatar-edit-btn" @click="openEditModal('avatar')" title="修改头像">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
              </button>
            </div>
            <div class="profile-info">
              <h2 class="section-title">{{ profile.name }}</h2>
              <p class="text-secondary">{{ profile.school }}</p>
              <p class="text-muted">{{ profile.grade }} · {{ profile.className }}</p>
            </div>
          </div>
          <div class="profile-stats">
            <div class="stat-item">
              <span class="stat-value">{{ profile.examCount || 0 }}</span>
              <span class="stat-label">考试次数</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ profile.reviewCount || 0 }}</span>
              <span class="stat-label">复盘次数</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ profile.taskComplete || 0 }}</span>
              <span class="stat-label">任务完成</span>
            </div>
          </div>
        </DataCard>

        <DataCard>
          <div class="card-header">
            <h2 class="section-title">学籍信息</h2>
            <button class="edit-btn" @click="openEditModal('basic')">编辑</button>
          </div>
          <div class="detail-list">
            <div class="detail-item">
              <span class="detail-label">学号</span>
              <span class="detail-value">{{ profile.studentId }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">年级</span>
              <span class="detail-value">{{ profile.grade }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">班级</span>
              <span class="detail-value">{{ profile.className }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">关注学科</span>
              <span class="detail-value highlight">{{ profile.subjectFocus }}</span>
            </div>
          </div>
        </DataCard>

        <DataCard>
          <div class="card-header">
            <h2 class="section-title">账号信息</h2>
            <button class="edit-btn" @click="openEditModal('account')">编辑</button>
          </div>
          <div class="detail-list">
            <div class="detail-item">
              <span class="detail-label">绑定手机</span>
              <span class="detail-value">{{ profile.phone }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">绑定邮箱</span>
              <span class="detail-value">{{ profile.email }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">账号状态</span>
              <StatusBadge :status="profile.accountStatus" :dot="false" />
            </div>
            <div class="detail-item">
              <span class="detail-label">注册时间</span>
              <span class="detail-value">{{ profile.registerTime || '2025-09-01' }}</span>
            </div>
          </div>
        </DataCard>
      </div>

      <!-- 学习画像 -->
      <DataCard class="mt-lg">
        <h2 class="section-title">学习画像</h2>
        <div class="learning-profile">
          <div class="profile-row">
            <span class="profile-label">目标学科</span>
            <span class="profile-value">{{ profile.targetSubject || profile.subjectFocus }}</span>
          </div>
          <div class="profile-section">
            <span class="section-label">擅长题型</span>
            <div class="tag-list">
              <span v-for="type in (profile.strengthTypes || '选择题、填空题').split('、')" :key="type" class="tag tag-primary">{{ type }}</span>
            </div>
          </div>
          <div class="profile-section">
            <span class="section-label">薄弱学科</span>
            <div class="tag-list">
              <span class="tag tag-warning">物理</span>
            </div>
          </div>
        </div>
      </DataCard>

      <!-- 通知偏好 -->
      <DataCard class="mt-lg">
        <div class="card-header">
          <h2 class="section-title">通知偏好</h2>
          <button class="edit-btn" @click="openEditModal('notify')">编辑</button>
        </div>
        <div class="notify-grid">
          <div class="notify-item" :class="{ active: profile.notifyHomework }">
            <span class="notify-title">作业提醒</span>
            <span class="notify-desc">新作业发布时接收通知</span>
          </div>
          <div class="notify-item" :class="{ active: profile.notifyReport }">
            <span class="notify-title">成绩报告提醒</span>
            <span class="notify-desc">新报告生成时接收通知</span>
          </div>
          <div class="notify-item" :class="{ active: profile.notifyReview }">
            <span class="notify-title">复盘提醒</span>
            <span class="notify-desc">错题需要复盘时接收提醒</span>
          </div>
          <div class="notify-item" :class="{ active: profile.notifySystem }">
            <span class="notify-title">系统公告</span>
            <span class="notify-desc">接收系统重要通知</span>
          </div>
        </div>
      </DataCard>

      <!-- 帮助与支持 -->
      <div class="grid grid-1 mt-lg">
        <DataCard>
          <div class="card-header">
            <h2 class="section-title">帮助与支持</h2>
          </div>
          <div class="support-grid">
            <div class="support-item" @click="openHelpModal">
              <div class="support-icon">?</div>
              <div class="support-info">
                <span class="support-title">常见问题</span>
                <span class="support-desc">查看FAQ解决常见问题</span>
              </div>
              <svg class="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </div>
            <div class="support-item" @click="openFeedbackModal">
              <div class="support-icon">!</div>
              <div class="support-info">
                <span class="support-title">问题反馈</span>
                <span class="support-desc">提交问题或建议给我们</span>
              </div>
              <svg class="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </div>
            <div class="support-item" @click="openAboutModal">
              <div class="support-icon">i</div>
              <div class="support-info">
                <span class="support-title">关于我们</span>
                <span class="support-desc">版本 {{ appVersion }}</span>
              </div>
              <svg class="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </div>
          </div>
        </DataCard>
      </div>
    </section>

    <!-- 加载状态 -->
    <section v-else-if="loading" class="section">
      <DataCard>
        <div class="loading-state">
          <div class="loading-spinner"></div>
          <p class="text-muted">加载中...</p>
        </div>
      </DataCard>
    </section>

    <!-- 错误状态 -->
    <section v-else class="section">
      <DataCard>
        <div class="error-state">
          <div class="error-icon">!</div>
          <h2 class="section-title">加载失败</h2>
          <p class="text-muted">{{ error }}</p>
          <button class="btn btn-primary mt-md" @click="retryLoad">重试</button>
        </div>
      </DataCard>
    </section>

    <!-- 帮助弹层 -->
    <Teleport to="body">
      <div v-if="showHelpModal" class="modal-overlay" @click="closeHelpModal">
        <div class="modal-card glass-card" @click.stop>
          <div class="modal-header">
            <div>
              <p class="modal-label">帮助中心</p>
              <h2 class="section-title">常见问题</h2>
            </div>
            <button class="close-btn" type="button" @click="closeHelpModal">×</button>
          </div>
          <div class="modal-content">
            <div v-for="article in helpList" :key="article.id" class="help-item">
              <h3 class="help-title">{{ article.title }}</h3>
              <p class="modal-text">{{ article.content }}</p>
            </div>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- 反馈弹层 -->
    <Teleport to="body">
      <div v-if="showFeedbackModal" class="modal-overlay" @click="closeFeedbackModal">
        <div class="modal-card glass-card" @click.stop>
          <div class="modal-header">
            <div>
              <p class="modal-label">问题反馈</p>
              <h2 class="section-title">提交反馈</h2>
            </div>
            <button class="close-btn" type="button" @click="closeFeedbackModal">×</button>
          </div>
          <div class="modal-content">
            <div class="form-group">
              <label class="form-label">反馈类型</label>
              <div class="radio-group">
                <label class="radio-item" v-for="type in feedbackTypes" :key="type.value">
                  <input type="radio" v-model="feedbackType" :value="type.value">
                  <span>{{ type.label }}</span>
                </label>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">反馈内容 <span class="required">*</span></label>
              <textarea 
                v-model="feedbackContent" 
                class="textarea" 
                rows="5" 
                placeholder="请详细描述你遇到的问题或建议..."
                maxlength="500"
              ></textarea>
              <span class="char-count">{{ feedbackContent.length }}/500</span>
            </div>
            <div class="form-group">
              <label class="form-label">联系方式（选填）</label>
              <input v-model="feedbackContact" type="text" class="input" placeholder="手机号或邮箱">
            </div>
            <div class="modal-actions">
              <button class="btn btn-secondary" type="button" @click="closeFeedbackModal">取消</button>
              <button class="btn btn-primary" type="button" @click="submitFeedbackForm" :disabled="!feedbackContent.trim() || submitting">
                <span v-if="submitting">提交中...</span>
                <span v-else>提交反馈</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- 关于弹层 -->
    <Teleport to="body">
      <div v-if="showAboutModal" class="modal-overlay" @click="closeAboutModal">
        <div class="modal-card glass-card" @click.stop>
          <div class="modal-header">
            <div>
              <p class="modal-label">关于</p>
              <h2 class="section-title">智慧教学平台</h2>
            </div>
            <button class="close-btn" type="button" @click="closeAboutModal">×</button>
          </div>
          <div class="modal-content about-content">
            <div class="about-logo">
              <div class="logo-circle">智</div>
              <div class="logo-text">
                <h3>智慧教学平台</h3>
                <p>Smart Teaching Platform</p>
              </div>
            </div>
            <div class="about-info">
              <div class="info-row">
                <span class="info-label">版本号</span>
                <span class="info-value">{{ appVersion }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">构建时间</span>
                <span class="info-value">{{ buildTime }}</span>
              </div>
            </div>
            <p class="about-desc">
              智慧教学平台是一款面向中小学的智能学习辅助系统，提供成绩分析、错题管理、精准教学等功能，帮助学生高效学习和教师精准施教。
            </p>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- 编辑弹层 -->
    <EditModal
      :show="showEditModal"
      :edit-mode="editMode"
      :profile="profile"
      @close="closeEditModal"
      @save="handleEditSave"
    />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import AppNavBar from '../components/AppNavBar.vue'
import DataCard from '../components/DataCard.vue'
import StatusBadge from '../components/StatusBadge.vue'
import EditModal from '../components/EditModal.vue'
import { fetchStudentProfile, fetchHelpArticles, submitFeedback, updateProfile } from '../services/api.js'

const appVersion = '1.0.0'
const buildTime = '2026-03-21'

const profile = ref(null)
const helpList = ref([])
const loading = ref(true)
const error = ref(null)

// 编辑弹层状态
const showEditModal = ref(false)
const editMode = ref(null)

// 弹层状态
const showHelpModal = ref(false)
const showFeedbackModal = ref(false)
const showAboutModal = ref(false)

// 反馈表单
const feedbackType = ref('suggestion')
const feedbackContent = ref('')
const feedbackContact = ref('')
const submitting = ref(false)
const submitSuccess = ref('')
const submitError = ref('')
const helpLoaded = ref(false)

const feedbackTypes = [
  { value: 'bug', label: '功能异常' },
  { value: 'suggestion', label: '改进建议' },
  { value: 'other', label: '其他' }
]

// 计算属性
const avatarText = computed(() => {
  return profile.value?.name ? profile.value.name.charAt(0) : '学'
})

const avatarStyle = computed(() => {
  const colors = [
    'linear-gradient(135deg, #667eea, #764ba2)',
    'linear-gradient(135deg, #f093fb, #f5576c)',
    'linear-gradient(135deg, #4facfe, #00f2fe)',
    'linear-gradient(135deg, #43e97b, #38f9d7)',
    'linear-gradient(135deg, #fa709a, #fee140)'
  ]
  const index = profile.value?.name?.charCodeAt(0) % colors.length || 0
  return { background: colors[index] }
})

// 方法
const retryLoad = async () => {
  loading.value = true
  error.value = null
  await loadProfile()
}

const loadProfile = async () => {
  try {
    profile.value = await fetchStudentProfile()
  } catch (e) {
    error.value = '无法加载个人资料，请稍后重试'
    console.error('Failed to load profile:', e)
  } finally {
    loading.value = false
  }
}

const openEditModal = (mode) => {
  editMode.value = mode
  showEditModal.value = true
}

const closeEditModal = () => {
  showEditModal.value = false
  editMode.value = null
}

const handleEditSave = async (data) => {
  try {
    const result = await updateProfile(data)
    const { message, ...nextProfile } = result || {}
    profile.value = {
      ...(profile.value || {}),
      ...nextProfile
    }
    closeEditModal()
    submitSuccess.value = message || '保存成功！'
    setTimeout(() => { submitSuccess.value = '' }, 3000)
  } catch (e) {
    submitError.value = '保存失败，请重试'
    setTimeout(() => { submitError.value = '' }, 3000)
  }
}

const openHelpModal = async () => {
  try {
    if (!helpLoaded.value) {
      helpList.value = await fetchHelpArticles()
      helpLoaded.value = true
    }
    showHelpModal.value = true
  } catch (e) {
    console.error('Failed to load help articles:', e)
  }
}

const closeHelpModal = () => {
  showHelpModal.value = false
}

const openFeedbackModal = () => {
  feedbackContent.value = ''
  feedbackContact.value = ''
  feedbackType.value = 'suggestion'
  submitSuccess.value = ''
  submitError.value = ''
  showFeedbackModal.value = true
}

const closeFeedbackModal = () => {
  showFeedbackModal.value = false
}

const openAboutModal = () => {
  showAboutModal.value = true
}

const closeAboutModal = () => {
  showAboutModal.value = false
}

const submitFeedbackForm = async () => {
  if (!feedbackContent.value.trim()) return
  
  submitting.value = true
  submitSuccess.value = ''
  submitError.value = ''
  
  try {
    const result = await submitFeedback({
      type: feedbackType.value,
      content: feedbackContent.value,
      contact: feedbackContact.value
    })
    
    if (result.success) {
      submitSuccess.value = result.message || '反馈已提交成功！'
      closeFeedbackModal()
      setTimeout(() => { submitSuccess.value = '' }, 5000)
    } else {
      submitError.value = result.message || '提交失败，请重试'
    }
  } catch (e) {
    submitError.value = '网络错误，请检查网络连接'
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  await loadProfile()
})
</script>

<style scoped>
.section {
  margin-top: var(--space-lg);
}

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-lg);
}

.feedback-banner {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-md) var(--space-lg);
  border-radius: var(--radius-md);
}

.feedback-banner.success {
  background: rgba(39, 174, 96, 0.15);
  border: 1px solid rgba(39, 174, 96, 0.3);
}

.feedback-banner.error {
  background: rgba(231, 76, 60, 0.15);
  border: 1px solid rgba(231, 76, 60, 0.3);
}

.feedback-icon {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 14px;
}

.success .feedback-icon {
  background: #27ae60;
  color: white;
}

.error .feedback-icon {
  background: #e74c3c;
  color: white;
}

.feedback-text {
  font-size: 14px;
  color: var(--text-primary);
}

/* 头像 */
.profile-card :deep(.card-body) {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.profile-summary {
  display: flex;
  align-items: center;
  gap: var(--space-lg);
}

.avatar-wrapper {
  position: relative;
}

.avatar-circle {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 28px;
  font-weight: 700;
  flex-shrink: 0;
}

.avatar-edit-btn {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--bg-white);
  border: 2px solid var(--glass-border);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.avatar-edit-btn:hover {
  background: var(--primary);
  border-color: var(--primary);
  color: white;
}

.avatar-edit-btn svg {
  width: 12px;
  height: 12px;
}

.profile-info .section-title {
  margin-bottom: var(--space-xs);
}

.profile-stats {
  display: flex;
  justify-content: space-around;
  padding-top: var(--space-lg);
  border-top: 1px solid var(--glass-border);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-xs);
}

.stat-value {
  font-size: 20px;
  font-weight: 700;
  color: var(--primary);
}

.stat-label {
  font-size: 12px;
  color: var(--text-muted);
}

/* 卡片头部 */
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-md);
}

.edit-btn {
  padding: var(--space-xs) var(--space-md);
  font-size: 13px;
  color: var(--primary);
  background: transparent;
  border: 1px solid var(--primary);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}

.edit-btn:hover {
  background: var(--primary);
  color: white;
}

/* 详情列表 */
.detail-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.detail-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
  padding-bottom: var(--space-sm);
  border-bottom: 1px dashed var(--glass-border);
}

.detail-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.detail-label {
  font-size: 13px;
  color: var(--text-secondary);
}

.detail-value {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  text-align: right;
}

.detail-value.highlight {
  color: var(--primary);
}

/* 学习画像 */
.learning-profile {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.profile-row {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding-bottom: var(--space-sm);
  border-bottom: 1px dashed var(--glass-border);
}

.profile-label {
  font-size: 13px;
  color: var(--text-secondary);
  min-width: 80px;
}

.profile-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.profile-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  padding-bottom: var(--space-sm);
  border-bottom: 1px dashed var(--glass-border);
}

.profile-section:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.section-label {
  font-size: 12px;
  color: var(--text-muted);
}

.tag-list {
  display: flex;
  gap: var(--space-sm);
  flex-wrap: wrap;
}

.tag {
  padding: var(--space-xs) var(--space-md);
  border-radius: 16px;
  font-size: 13px;
  font-weight: 500;
}

.tag-primary {
  background: rgba(93, 156, 236, 0.12);
  color: var(--primary);
}

.tag-warning {
  background: rgba(243, 156, 18, 0.12);
  color: #f39c12;
}

/* 通知偏好网格 */
.notify-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-md);
}

.notify-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: var(--space-md);
  background: var(--glass-bg);
  border-radius: var(--radius-md);
  border: 1px solid transparent;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.notify-item.active {
  background: rgba(39, 174, 96, 0.08);
  border-color: rgba(39, 174, 96, 0.3);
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

.notify-item.active .notify-title {
  color: #27ae60;
}

/* 开关 */
.preference-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.preference-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-sm) 0;
}

.preference-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.preference-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.preference-desc {
  font-size: 12px;
  color: var(--text-muted);
}

.switch {
  position: relative;
  width: 44px;
  height: 24px;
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

/* 支持项 */
.support-grid {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.support-item {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-md);
  background: var(--glass-bg);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.support-item:hover {
  background: rgba(93, 156, 236, 0.1);
}

.support-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--primary);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 16px;
  flex-shrink: 0;
}

.support-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.support-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.support-desc {
  font-size: 12px;
  color: var(--text-muted);
}

.arrow-icon {
  width: 20px;
  height: 20px;
  color: var(--text-muted);
}

/* 加载状态 */
.loading-state,
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--space-xl);
  text-align: center;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid var(--glass-border);
  border-top-color: var(--primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: var(--space-md);
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.error-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #e74c3c;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 24px;
  margin-bottom: var(--space-md);
}

/* 模态框 */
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
  width: min(600px, 100%);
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

/* 帮助内容 */
.help-item {
  padding-bottom: var(--space-md);
  border-bottom: 1px solid rgba(255, 255, 255, 0.25);
}

.help-item:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

.help-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: var(--space-xs);
}

.modal-text {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.8;
}

/* 表单 */
.form-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  position: relative;
}

.form-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
}

.form-label .required {
  color: #e74c3c;
}

.radio-group {
  display: flex;
  gap: var(--space-lg);
}

.radio-item {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  cursor: pointer;
  font-size: 14px;
  color: var(--text-primary);
}

.radio-item input {
  accent-color: var(--primary);
}

.textarea {
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-sm);
  background: var(--bg-white);
  font-size: 14px;
  resize: vertical;
  font-family: inherit;
}

.textarea:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(93, 156, 236, 0.1);
}

.char-count {
  position: absolute;
  right: var(--space-sm);
  bottom: var(--space-sm);
  font-size: 12px;
  color: var(--text-muted);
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

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-sm);
  padding-top: var(--space-md);
  border-top: 1px solid var(--glass-border);
}

/* 关于 */
.about-content {
  text-align: center;
}

.about-logo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-md);
  margin-bottom: var(--space-lg);
}

.logo-circle {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  background: linear-gradient(135deg, var(--primary), var(--primary-light));
  color: white;
  font-size: 28px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-text h3 {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 2px;
}

.logo-text p {
  font-size: 12px;
  color: var(--text-muted);
}

.about-info {
  display: flex;
  justify-content: center;
  gap: var(--space-xl);
  padding: var(--space-md);
  background: var(--glass-bg);
  border-radius: var(--radius-md);
  margin-bottom: var(--space-lg);
}

.info-row {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.info-label {
  font-size: 12px;
  color: var(--text-muted);
}

.info-value {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.about-desc {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.8;
}

/* 按钮 */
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

/* 响应式 */
@media (max-width: 768px) {
  .grid-3 {
    grid-template-columns: 1fr;
  }
  
  .grid-2 {
    grid-template-columns: 1fr;
  }
  
  .profile-summary {
    flex-direction: column;
    text-align: center;
  }
  
  .profile-stats {
    flex-direction: row;
    justify-content: space-around;
  }
  
  .modal-card {
    padding: var(--space-lg);
  }
}
</style>
