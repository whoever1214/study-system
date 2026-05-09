<template>
  <div class="personal-center">
    <!-- 顶部导航 -->
    <AppNavBar />

    <div class="page-container">
      <div class="personal-layout">
        <!-- 左侧边栏 -->
        <aside class="sidebar glass-card">
          <div class="user-profile">
            <div class="avatar-wrapper">
              <img 
                v-if="formData.avatar" 
                :src="formData.avatar" 
                alt="头像" 
                class="avatar-img"
              />
              <div v-else class="avatar-placeholder">
                {{ formData.name ? formData.name.charAt(0) : 'U' }}
              </div>
              <label class="avatar-edit">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                <input 
                  type="file" 
                  accept="image/*" 
                  @change="handleAvatarChange" 
                  hidden
                />
              </label>
            </div>
            <div class="user-name">{{ formData.accountName || '教师用户' }}</div>
          </div>
          
          <nav class="sidebar-menu">
            <a href="#" class="menu-item active">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              个人信息
            </a>
            <a href="#" class="menu-item" :class="{ active: activeMenu === 'password' }" @click.prevent="openPasswordModal">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              修改密码
            </a>
          </nav>
        </aside>

        <!-- 右侧内容 -->
        <main class="content glass-card">
          <div class="content-header">
            <h2 class="content-title">个人信息</h2>
            <button class="btn btn-primary" @click="handleSave">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                <polyline points="17,21 17,13 7,13 7,21"/>
                <polyline points="7,3 7,8 15,8"/>
              </svg>
              保存
            </button>
          </div>

          <div class="form-grid">
            <!-- 姓名 -->
            <div class="form-item">
              <label class="form-label">姓名</label>
              <input 
                v-model="formData.name" 
                type="text" 
                class="input" 
                placeholder="请输入姓名"
              />
            </div>

            <!-- 性别 -->
            <div class="form-item">
              <label class="form-label">性别</label>
              <div class="radio-group">
                <label class="radio-label" :class="{ active: formData.gender === '男' }">
                  <input 
                    v-model="formData.gender" 
                    type="radio" 
                    name="gender" 
                    value="男"
                  />
                  <span class="radio-text">男</span>
                </label>
                <label class="radio-label" :class="{ active: formData.gender === '女' }">
                  <input 
                    v-model="formData.gender" 
                    type="radio" 
                    name="gender" 
                    value="女"
                  />
                  <span class="radio-text">女</span>
                </label>
              </div>
            </div>

            <!-- 手机号 -->
            <div class="form-item">
              <label class="form-label">手机号</label>
              <input 
                v-model="formData.phone" 
                type="tel" 
                class="input" 
                placeholder="请输入手机号"
              />
            </div>

            <!-- 邮箱 -->
            <div class="form-item">
              <label class="form-label">邮箱</label>
              <input 
                v-model="formData.email" 
                type="email" 
                class="input" 
                placeholder="请输入邮箱"
              />
            </div>

            <!-- 头像 -->
            <div class="form-item full-width">
              <label class="form-label">头像</label>
              <div class="avatar-upload">
                <div class="upload-hint">
                  支持 JPG、PNG 格式，文件大小不超过 5MB
                </div>
              </div>
            </div>

            <!-- 学科 -->
            <div class="form-item">
              <label class="form-label">学科</label>
              <select v-model="formData.subject" class="select">
                <option value="">请选择学科</option>
                <option value="语文">语文</option>
                <option value="数学">数学</option>
                <option value="英语">英语</option>
                <option value="物理">物理</option>
                <option value="化学">化学</option>
                <option value="生物">生物</option>
              </select>
            </div>

            <!-- 年段 -->
            <div class="form-item">
              <label class="form-label">年段</label>
              <select v-model="formData.gradeSection" class="select">
                <option value="">请选择年段</option>
                <option value="高一">高一</option>
                <option value="高二">高二</option>
                <option value="高三">高三</option>
              </select>
            </div>

            <!-- 班级 -->
            <div class="form-item">
              <label class="form-label">班级</label>
              <select v-model="formData.class" class="select">
                <option value="">请选择班级</option>
                <option value="高三(1)班">高三(1)班</option>
                <option value="高三(2)班">高三(2)班</option>
                <option value="高三(3)班">高三(3)班</option>
                <option value="高三(4)班">高三(4)班</option>
              </select>
            </div>

            <!-- 备注 -->
            <div class="form-item full-width">
              <label class="form-label">备注</label>
              <textarea 
                v-model="formData.remarks" 
                class="textarea" 
                placeholder="请输入备注信息"
                rows="3"
              ></textarea>
            </div>
          </div>
        </main>
      </div>
    </div>

    <!-- 密码修改弹窗 -->
    <Teleport to="body">
      <div v-if="showPasswordModal" class="modal-overlay" @click.self="closePasswordModal">
        <div class="modal-content glass-card">
          <div class="modal-header">
            <h3 class="modal-title">修改密码</h3>
            <button class="modal-close" @click="closePasswordModal">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
          
          <div class="modal-body">
            <div class="form-item">
              <label class="form-label">原密码</label>
              <input 
                v-model="passwordForm.oldPassword" 
                type="password" 
                class="input" 
                :class="{ 'input-error': passwordErrors.oldPassword }"
                placeholder="请输入原密码"
              />
              <span v-if="passwordErrors.oldPassword" class="error-text">{{ passwordErrors.oldPassword }}</span>
            </div>

            <div class="form-item">
              <label class="form-label">新密码</label>
              <input 
                v-model="passwordForm.newPassword" 
                type="password" 
                class="input" 
                :class="{ 'input-error': passwordErrors.newPassword }"
                placeholder="请输入新密码（至少6位，包含字母和数字）"
              />
              <span v-if="passwordErrors.newPassword" class="error-text">{{ passwordErrors.newPassword }}</span>
            </div>

            <div class="form-item">
              <label class="form-label">确认新密码</label>
              <input 
                v-model="passwordForm.confirmPassword" 
                type="password" 
                class="input" 
                :class="{ 'input-error': passwordErrors.confirmPassword }"
                placeholder="请再次输入新密码"
              />
              <span v-if="passwordErrors.confirmPassword" class="error-text">{{ passwordErrors.confirmPassword }}</span>
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn btn-secondary" @click="closePasswordModal">取消</button>
            <button class="btn btn-primary" @click="submitPassword">确认修改</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import AppNavBar from '../components/AppNavBar.vue'

// 当前激活的菜单
const activeMenu = ref('profile')

// 密码修改弹窗
const showPasswordModal = ref(false)
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})
const passwordErrors = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const formData = reactive({
  accountName: 'zhanglaoshi',
  name: '张老师',
  gender: '男',
  phone: '13800138000',
  email: 'zhanglaoshi@school.edu',
  avatar: '',
  subject: '数学',
  gradeSection: '高三',
  class: '高三(1)班',
  remarks: ''
})

const handleAvatarChange = (event) => {
  const file = event.target.files[0]
  if (!file) return

  // 检查文件大小 (5MB = 5 * 1024 * 1024)
  if (file.size > 5 * 1024 * 1024) {
    alert('文件大小不能超过5MB')
    return
  }

  // 检查文件格式
  const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg']
  if (!allowedTypes.includes(file.type)) {
    alert('仅支持 JPG、PNG 格式')
    return
  }

  // 预览头像
  const reader = new FileReader()
  reader.onload = (e) => {
    formData.avatar = e.target.result
  }
  reader.readAsDataURL(file)
}

const handleSave = () => {
  console.log('保存个人信息:', formData)
  alert('保存成功！')
}

// 打开密码修改弹窗
const openPasswordModal = () => {
  // 重置表单
  passwordForm.oldPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
  passwordErrors.oldPassword = ''
  passwordErrors.newPassword = ''
  passwordErrors.confirmPassword = ''
  showPasswordModal.value = true
}

// 关闭密码修改弹窗
const closePasswordModal = () => {
  showPasswordModal.value = false
}

// 验证密码格式（字母+数字）
const validatePassword = (password) => {
  const hasLetter = /[a-zA-Z]/.test(password)
  const hasNumber = /[0-9]/.test(password)
  return hasLetter && hasNumber
}

// 提交密码修改
const submitPassword = () => {
  // 重置错误信息
  passwordErrors.oldPassword = ''
  passwordErrors.newPassword = ''
  passwordErrors.confirmPassword = ''

  let isValid = true

  // 验证原密码
  if (!passwordForm.oldPassword) {
    passwordErrors.oldPassword = '请输入原密码'
    isValid = false
  } else if (passwordForm.oldPassword.length < 6) {
    passwordErrors.oldPassword = '原密码至少6位'
    isValid = false
  }

  // 验证新密码
  if (!passwordForm.newPassword) {
    passwordErrors.newPassword = '请输入新密码'
    isValid = false
  } else if (passwordForm.newPassword.length < 6) {
    passwordErrors.newPassword = '新密码至少6位'
    isValid = false
  } else if (!validatePassword(passwordForm.newPassword)) {
    passwordErrors.newPassword = '新密码必须包含字母和数字'
    isValid = false
  }

  // 验证确认密码
  if (!passwordForm.confirmPassword) {
    passwordErrors.confirmPassword = '请输入确认密码'
    isValid = false
  } else if (passwordForm.confirmPassword !== passwordForm.newPassword) {
    passwordErrors.confirmPassword = '两次输入的密码不一致'
    isValid = false
  }

  if (!isValid) return

  // 模拟密码修改成功
  console.log('修改密码:', passwordForm)
  alert('密码修改成功！')
  closePasswordModal()
}
</script>

<style scoped>
.personal-center {
  min-height: 100vh;
}

.page-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: var(--space-lg);
}

.personal-layout {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: var(--space-lg);
}

@media (max-width: 900px) {
  .personal-layout {
    grid-template-columns: 1fr;
  }
}

/* 左侧边栏 */
.sidebar {
  padding: var(--space-lg);
  height: fit-content;
}

.user-profile {
  text-align: center;
  padding-bottom: var(--space-lg);
  border-bottom: 1px solid var(--glass-border);
  margin-bottom: var(--space-lg);
}

.avatar-wrapper {
  position: relative;
  width: 100px;
  height: 100px;
  margin: 0 auto var(--space-md);
}

.avatar-img,
.avatar-placeholder {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.avatar-placeholder {
  background: linear-gradient(135deg, var(--primary), var(--primary-light));
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 36px;
  font-weight: 600;
}

.avatar-edit {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 32px;
  height: 32px;
  background: var(--primary);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.avatar-edit:hover {
  background: var(--primary-dark);
  transform: scale(1.1);
}

.avatar-edit svg {
  width: 16px;
  height: 16px;
  color: white;
}

.user-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.sidebar-menu {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.menu-item {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-md);
  border-radius: var(--radius-md);
  text-decoration: none;
  color: var(--text-secondary);
  font-size: 14px;
  transition: all 0.3s ease;
}

.menu-item:hover {
  background: rgba(93, 156, 236, 0.1);
  color: var(--primary);
}

.menu-item.active {
  background: var(--primary);
  color: white;
}

.menu-item svg {
  width: 18px;
  height: 18px;
}

/* 右侧内容 */
.content {
  padding: var(--space-lg);
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-xl);
}

.content-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
}

.content-header .btn {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
}

.content-header .btn svg {
  width: 16px;
  height: 16px;
}

/* 表单 */
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-lg);
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.form-item.full-width {
  grid-column: span 2;
}

.form-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.input,
.select,
.textarea {
  width: 100%;
}

.textarea {
  resize: vertical;
  min-height: 80px;
  padding: var(--space-md);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-sm);
  background: var(--bg-white);
  font-size: 14px;
  font-family: inherit;
}

.textarea:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(93, 156, 236, 0.1);
}

/* 单选按钮组 */
.radio-group {
  display: flex;
  gap: var(--space-md);
}

.radio-label {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all 0.3s ease;
}

.radio-label:hover {
  border-color: var(--primary);
}

.radio-label.active {
  background: var(--primary);
  border-color: var(--primary);
  color: white;
}

.radio-label input {
  display: none;
}

.radio-text {
  font-size: 14px;
}

/* 头像上传提示 */
.avatar-upload {
  padding: var(--space-md);
  background: rgba(93, 156, 236, 0.05);
  border-radius: var(--radius-sm);
}

.upload-hint {
  font-size: 12px;
  color: var(--text-muted);
}

@media (max-width: 600px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
  
  .form-item.full-width {
    grid-column: span 1;
  }
}

/* 弹窗样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.modal-content {
  width: 100%;
  max-width: 420px;
  padding: 0;
  border-radius: var(--radius-lg);
  background: var(--bg-white);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-lg);
  border-bottom: 1px solid var(--glass-border);
}

.modal-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.modal-close {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  transition: all 0.3s ease;
}

.modal-close:hover {
  background: rgba(0, 0, 0, 0.05);
  color: var(--text-primary);
}

.modal-close svg {
  width: 20px;
  height: 20px;
}

.modal-body {
  padding: var(--space-lg);
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-md);
  padding: var(--space-lg);
  border-top: 1px solid var(--glass-border);
}

/* 输入框错误状态 */
.input-error {
  border-color: #e74c3c !important;
}

.input-error:focus {
  border-color: #e74c3c !important;
  box-shadow: 0 0 0 3px rgba(231, 76, 60, 0.1) !important;
}

.error-text {
  font-size: 12px;
  color: #e74c3c;
}
</style>
