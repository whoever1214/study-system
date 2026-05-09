<template>
  <div class="search-filter">
    <el-form :inline="true" :model="modelValue" class="search-form">
      <slot></slot>
      <el-form-item>
        <el-button type="primary" @click="handleSearch">搜索</el-button>
        <el-button @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup>

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['search', 'reset', 'update:modelValue'])

const handleSearch = () => {
  emit('search', { ...props.modelValue })
  emit('update:modelValue', { ...props.modelValue })
}

const handleReset = () => {
  const nextValue = {}
  Object.keys(props.modelValue).forEach(key => {
    props.modelValue[key] = ''
    nextValue[key] = ''
  })
  emit('update:modelValue', nextValue)
  emit('reset')
}
</script>

<style scoped>
.search-filter {
  padding: var(--space-md);
  background: rgba(255, 255, 255, 0.5);
  border-radius: var(--radius-md);
  margin-bottom: var(--space-md);
}

.search-form {
  margin-bottom: 0;
}
</style>
