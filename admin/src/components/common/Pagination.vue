<template>
  <div class="pagination-container">
    <el-pagination
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :page-sizes="[10, 20, 50, 100]"
      :total="total"
      layout="total, sizes, prev, pager, next, jumper"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  total: {
    type: Number,
    default: 0
  },
  page: {
    type: Number,
    default: 1
  },
  limit: {
    type: Number,
    default: 20
  }
})

const emit = defineEmits(['pagination'])

const currentPage = computed({
  get: () => props.page,
  set: (val) => emit('pagination', { page: val, limit: props.limit })
})

const pageSize = computed({
  get: () => props.limit,
  set: (val) => emit('pagination', { page: props.page, limit: val })
})

const handleSizeChange = (val) => {
  emit('pagination', { page: props.page, limit: val })
}

const handleCurrentChange = (val) => {
  emit('pagination', { page: val, limit: props.limit })
}
</script>

<style scoped>
.pagination-container {
  display: flex;
  justify-content: flex-end;
  padding: var(--space-md) 0;
}
</style>
