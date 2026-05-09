<template>
  <div class="data-table-wrapper glass-card">
    <table class="table">
      <thead>
        <tr>
          <th 
            v-for="col in columns" 
            :key="col.key"
            :style="{ width: col.width }"
          >
            {{ col.label }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr 
          v-for="(row, index) in data" 
          :key="resolveRowKey(row, index)"
          @click="$emit('row-click', row)"
        >
          <td v-for="col in columns" :key="col.key">
            <slot :name="`cell-${col.key}`" :row="row" :value="row[col.key]">
              {{ row[col.key] }}
            </slot>
          </td>
        </tr>
        <tr v-if="data.length === 0">
          <td :colspan="columns.length" class="empty-cell">
            暂无数据
          </td>
        </tr>
      </tbody>
    </table>
    
    <!-- Pagination -->
    <div v-if="showPagination" class="pagination">
      <span class="pagination-info">
        共 {{ total }} 条记录，第 {{ currentPage }}/{{ totalPages }} 页
      </span>
      <div class="pagination-buttons">
        <button 
          class="btn btn-secondary" 
          :disabled="currentPage === 1"
          @click="$emit('page-change', currentPage - 1)"
        >
          上一页
        </button>
        <button 
          class="btn btn-secondary" 
          :disabled="currentPage === totalPages"
          @click="$emit('page-change', currentPage + 1)"
        >
          下一页
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  columns: {
    type: Array,
    required: true
  },
  data: {
    type: Array,
    default: () => []
  },
  rowKey: {
    type: [String, Function],
    default: 'id'
  },
  showPagination: {
    type: Boolean,
    default: false
  },
  total: {
    type: Number,
    default: 0
  },
  currentPage: {
    type: Number,
    default: 1
  },
  pageSize: {
    type: Number,
    default: 10
  }
})

defineEmits(['row-click', 'page-change'])

const resolveRowKey = (row, index) => {
  if (typeof props.rowKey === 'function') {
    return props.rowKey(row, index)
  }

  if (props.rowKey && row?.[props.rowKey] != null) {
    return row[props.rowKey]
  }

  return index
}

const totalPages = computed(() => {
  return Math.ceil(props.total / props.pageSize) || 1
})
</script>

<style scoped>
.data-table-wrapper {
  overflow: hidden;
}

.table {
  width: 100%;
}

.table thead tr {
  background: rgba(93, 156, 236, 0.1);
}

.table th {
  padding: var(--space-md);
  font-weight: 600;
  color: var(--text-primary);
  text-align: left;
  border-bottom: 2px solid var(--primary-light);
}

.table td {
  padding: var(--space-md);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  color: var(--text-secondary);
}

.table tbody tr {
  transition: all 0.2s ease;
}

.table tbody tr:hover {
  background: rgba(93, 156, 236, 0.05);
  cursor: pointer;
}

.empty-cell {
  text-align: center;
  color: var(--text-muted);
  padding: var(--space-xl) !important;
}

.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-md) var(--space-lg);
  border-top: 1px solid var(--glass-border);
}

.pagination-info {
  font-size: 13px;
  color: var(--text-muted);
}

.pagination-buttons {
  display: flex;
  gap: var(--space-sm);
}

.pagination-buttons .btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
