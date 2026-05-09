<template>
  <div class="user-info-panel glass-card">
    <div class="user-avatar">
      <span>{{ avatarText }}</span>
    </div>
    <div class="user-details">
      <div class="user-name">{{ userInfo.name }}</div>
      <div class="user-meta">
        <div class="meta-item">
          <span class="meta-label">学校：</span>
          <span class="meta-value">{{ userInfo.school }}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">年级：</span>
          <span class="meta-value">{{ userInfo.grade }}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">科目：</span>
          <span class="meta-value">{{ userInfo.subject }}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">班级：</span>
          <span class="meta-value">{{ userInfo.class }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  userInfo: {
    type: Object,
    default: () => ({
      name: '张老师',
      school: '市第一中学',
      grade: '高三',
      subject: '数学',
      class: '高三(1)班'
    })
  }
})

const avatarText = computed(() => {
  return props.userInfo.name ? props.userInfo.name.charAt(0) : 'U'
})
</script>

<style scoped>
.user-info-panel {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-md);
}

.user-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary), var(--primary-light));
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 20px;
  font-weight: 600;
  flex-shrink: 0;
}

.user-details {
  flex: 1;
}

.user-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: var(--space-xs);
}

.user-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.meta-item {
  font-size: 12px;
  color: var(--text-secondary);
}

.meta-label {
  color: var(--text-muted);
}

.meta-value {
  color: var(--text-secondary);
}
</style>
