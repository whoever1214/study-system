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

const badgeMap = {
  '已出报告': { type: 'success', text: '已出报告' },
  '待发布': { type: 'warning', text: '待发布' },
  '需复盘': { type: 'info', text: '需复盘' },
  '已完成': { type: 'success', text: '已完成' },
  '待练习': { type: 'warning', text: '待练习' },
  '待完成': { type: 'warning', text: '待完成' },
  '已提交': { type: 'info', text: '已提交' }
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

.badge-default {
  background: rgba(149, 165, 166, 0.15);
  color: #95a5a6;
}
</style>
