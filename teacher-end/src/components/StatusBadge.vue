<template>
  <span class="status-badge" :class="`badge-${type}`">
    <span v-if="dot" class="badge-dot"></span>
    {{ text }}
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: {
    type: String,
    required: true
  },
  dot: {
    type: Boolean,
    default: true
  }
})

// Map status to badge type and text
const badgeMap = {
  '阅卷进行中': { type: 'warning', text: '阅卷进行中' },
  '已结束': { type: 'success', text: '已结束' },
  '待发布': { type: 'info', text: '待发布' },
  '已发布': { type: 'success', text: '已发布' },
  '草稿': { type: 'default', text: '草稿' },
  '已完成': { type: 'success', text: '已完成' },
  '进行中': { type: 'warning', text: '进行中' },
  '未开始': { type: 'default', text: '未开始' },
  '逾期': { type: 'danger', text: '逾期' }
}

const type = computed(() => badgeMap[props.status]?.type || 'default')
const text = computed(() => badgeMap[props.status]?.text || props.status)
</script>

<style scoped>
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.badge-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.badge-success {
  background: rgba(39, 174, 96, 0.15);
  color: #27ae60;
}

.badge-warning {
  background: rgba(241, 196, 15, 0.15);
  color: #f39c12;
}

.badge-info {
  background: rgba(52, 152, 219, 0.15);
  color: #3498db;
}

.badge-danger {
  background: rgba(231, 76, 60, 0.15);
  color: #e74c3c;
}

.badge-default {
  background: rgba(149, 165, 166, 0.15);
  color: #95a5a6;
}
</style>
