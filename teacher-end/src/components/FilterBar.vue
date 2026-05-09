<template>
  <div class="filter-bar glass-card">
    <div class="filter-items">
      <div 
        v-for="filter in filters" 
        :key="filter.key" 
        class="filter-item"
      >
        <label v-if="filter.label" class="filter-label">{{ filter.label }}</label>
        
        <!-- Select -->
        <select 
          v-if="filter.type === 'select'"
          v-model="filterValues[filter.key]"
          class="select"
          @change="handleChange"
        >
          <option 
            v-for="opt in filter.options" 
            :key="opt.value" 
            :value="opt.value"
          >
            {{ opt.label }}
          </option>
        </select>
        
        <!-- Multiple Select for classes -->
        <select 
          v-else-if="filter.type === 'multi-select'"
          v-model="filterValues[filter.key]"
          class="select"
          @change="handleChange"
        >
          <option value="全部">全部</option>
          <option 
            v-for="opt in filter.options" 
            :key="opt.value" 
            :value="opt.value"
          >
            {{ opt.label }}
          </option>
        </select>
        
        <!-- Radio Group -->
        <div v-else-if="filter.type === 'radio'" class="radio-group">
          <label 
            v-for="opt in filter.options" 
            :key="opt.value"
            class="radio-item"
            :class="{ active: filterValues[filter.key] === opt.value }"
          >
            <input 
              type="radio" 
              :name="filter.key" 
              :value="opt.value"
              v-model="filterValues[filter.key]"
              @change="handleChange"
            />
            {{ opt.label }}
          </label>
        </div>
      </div>
      
      <div class="filter-actions">
        <button class="btn btn-secondary" @click="handleReset">重置</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, watch } from 'vue'

const props = defineProps({
  filters: {
    type: Array,
    required: true
  },
  modelValue: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['update:modelValue', 'change'])

const filterValues = reactive({})

const buildDefaultValues = (filters) => {
  return filters.reduce((values, filter) => {
    values[filter.key] = filter.default || ''
    return values
  }, {})
}

const applyFilterValues = (values) => {
  Object.keys(filterValues).forEach((key) => {
    if (!(key in values)) {
      delete filterValues[key]
    }
  })

  Object.entries(values).forEach(([key, value]) => {
    filterValues[key] = value
  })
}

const emitChange = () => {
  emit('change', { ...filterValues })
}

watch(
  () => props.filters,
  (filters) => {
    applyFilterValues(buildDefaultValues(filters))
    emit('update:modelValue', { ...filterValues })
  },
  { immediate: true }
)

watch(
  filterValues,
  (newValues) => {
    emit('update:modelValue', { ...newValues })
  },
  { deep: true }
)

const handleChange = () => {
  emitChange()
}

const handleReset = () => {
  applyFilterValues(buildDefaultValues(props.filters))
  emit('update:modelValue', { ...filterValues })
  emitChange()
}
</script>

<style scoped>
.filter-bar {
  padding: var(--space-md) var(--space-lg);
  margin-bottom: var(--space-lg);
}

.filter-items {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-md);
  align-items: flex-end;
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.filter-label {
  font-size: 12px;
  color: var(--text-muted);
  font-weight: 500;
}

.select {
  min-width: 120px;
}

.radio-group {
  display: flex;
  gap: var(--space-sm);
}

.radio-item {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: var(--space-xs) var(--space-sm);
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-size: 13px;
  color: var(--text-secondary);
  transition: all 0.2s ease;
}

.radio-item:hover {
  background: rgba(93, 156, 236, 0.1);
}

.radio-item.active {
  background: var(--primary);
  color: white;
}

.radio-item input {
  display: none;
}

.filter-actions {
  margin-left: auto;
}
</style>
