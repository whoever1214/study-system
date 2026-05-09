<template>
  <span :class="['status-tag', `status-tag--${type}`]">
    {{ text }}
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: {
    type: String,
    default: 'info'
  },
  text: {
    type: String,
    default: ''
  }
})

const type = computed(() => {
  const typeMap = {
    active: 'success',
    enabled: 'success',
    published: 'success',
    success: 'success',
    inactive: 'info',
    disabled: 'info',
    draft: 'info',
    archived: 'info',
    warning: 'warning',
    pending: 'warning',
    error: 'danger',
    deleted: 'danger',
    danger: 'danger'
  }
  return typeMap[props.status] || 'info'
})
</script>
