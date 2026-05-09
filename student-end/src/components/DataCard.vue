<template>
  <div class="data-card glass-card" :class="{ clickable }">
    <div v-if="title || $slots.header" class="card-header">
      <slot name="header">
        <h3 class="card-title">{{ title }}</h3>
      </slot>
    </div>
    <div class="card-body">
      <slot></slot>
    </div>
    <div v-if="$slots.footer" class="card-footer">
      <slot name="footer"></slot>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    default: ''
  },
  clickable: {
    type: Boolean,
    default: false
  }
})
</script>

<style scoped>
.data-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: var(--space-lg);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.data-card.clickable {
  cursor: pointer;
}

.data-card.clickable:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 28px rgba(31, 38, 135, 0.16);
}

.card-header {
  margin-bottom: var(--space-md);
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.card-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  color: var(--text-secondary);
}

.card-footer {
  margin-top: auto;
  padding-top: var(--space-md);
  border-top: 1px solid var(--glass-border);
}
</style>
