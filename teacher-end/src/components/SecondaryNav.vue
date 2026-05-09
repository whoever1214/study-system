<template>
  <div class="secondary-nav glass-card">
    <nav class="secondary-nav-menu">
      <button 
        v-for="item in items" 
        :key="item.value"
        class="nav-tab"
        :class="{ active: modelValue === item.value }"
        @click="$emit('update:modelValue', item.value)"
      >
        {{ item.label }}
        <span v-if="item.count !== undefined" class="nav-count">{{ item.count }}</span>
      </button>
    </nav>
  </div>
</template>

<script setup>
defineProps({
  items: {
    type: Array,
    required: true
  },
  modelValue: {
    type: [String, Number],
    required: true
  }
})

defineEmits(['update:modelValue'])
</script>

<style scoped>
.secondary-nav {
  padding: var(--space-xs);
  margin-bottom: var(--space-lg);
}

.secondary-nav-menu {
  display: flex;
  gap: var(--space-xs);
}

.nav-tab {
  flex: 1;
  padding: var(--space-sm) var(--space-md);
  border: none;
  background: transparent;
  border-radius: var(--radius-md);
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
}

.nav-tab:hover {
  background: rgba(93, 156, 236, 0.1);
  color: var(--primary);
}

.nav-tab.active {
  background: var(--primary);
  color: white;
}

.nav-count {
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
  background: rgba(255, 255, 255, 0.3);
}

.nav-tab:not(.active) .nav-count {
  background: rgba(93, 156, 236, 0.15);
}
</style>
