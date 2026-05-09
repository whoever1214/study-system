<template>
  <div class="menu-list page-container">
    <div class="page-header">
      <h1 class="page-title">菜单管理</h1>
      <el-button type="primary" @click="handleCreate(null)">
        <el-icon><Plus /></el-icon>
        新增菜单
      </el-button>
    </div>

    <div class="content-card">
      <el-tree
        :data="treeData"
        :props="{ label: 'name', children: 'children' }"
        node-key="id"
        :default-expanded-keys="defaultExpandedKeys"
      >
        <template #default="{ data }">
          <span class="menu-node">
            <span class="menu-info">
              <el-icon v-if="data.icon"><component :is="data.icon" /></el-icon>
              <span>{{ data.name }}</span>
              <span class="menu-path">{{ data.path }}</span>
              <span v-if="data.permission" class="menu-permission">{{ data.permission }}</span>
            </span>
            <span class="menu-actions">
              <el-button link type="primary" size="small" @click="handleCreate(data)">添加子菜单</el-button>
              <el-button link type="primary" size="small" @click="handleEdit(data)">编辑</el-button>
              <el-button link type="danger" size="small" @click="handleDelete(data)">删除</el-button>
            </span>
          </span>
        </template>
      </el-tree>
    </div>

    <ConfirmDialog
      v-model="dialogVisible"
      :title="dialogTitle"
      @confirm="handleSubmit"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="菜单名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入菜单名称" />
        </el-form-item>
        <el-form-item label="路由路径" prop="path">
          <el-input v-model="form.path" placeholder="请输入路由路径" />
        </el-form-item>
        <el-form-item label="图标" prop="icon">
          <el-input v-model="form.icon" placeholder="请输入图标名称" />
        </el-form-item>
        <el-form-item label="权限标识" prop="permission">
          <el-input v-model="form.permission" placeholder="例如：ai:prompt:read" />
        </el-form-item>
        <el-form-item label="排序" prop="order">
          <el-input-number v-model="form.order" :min="0" />
        </el-form-item>
      </el-form>
    </ConfirmDialog>
  </div>
</template>

<script setup>
import { computed, ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { usePermissionStore } from '@/stores/permission'
import { getMenuList, createMenu, updateMenu, deleteMenu } from '@/api/system/menu'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'

const permissionStore = usePermissionStore()
const loading = ref(false)
const treeData = ref([])
const dialogVisible = ref(false)
const dialogTitle = ref('新增菜单')
const currentParent = ref(null)

const defaultExpandedKeys = computed(() => treeData.value.slice(0, 6).map(item => item.id))

const formRef = ref(null)
const form = reactive({
  id: null,
  name: '',
  path: '',
  icon: '',
  permission: '',
  order: 0,
})

const rules = {
  name: [{ required: true, message: '请输入菜单名称', trigger: 'blur' }],
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getMenuList()
    treeData.value = res.data || []
  } catch (error) {
    ElMessage.error('加载菜单失败')
  } finally {
    loading.value = false
  }
}

const handleCreate = parent => {
  currentParent.value = parent
  dialogTitle.value = parent ? `新增子菜单 - ${parent.name}` : '新增菜单'
  Object.assign(form, { id: null, name: '', path: '', icon: '', permission: '', order: 0 })
  dialogVisible.value = true
}

const handleEdit = data => {
  currentParent.value = null
  dialogTitle.value = `编辑菜单 - ${data.name}`
  Object.assign(form, { ...data })
  dialogVisible.value = true
}

const handleDelete = async data => {
  try {
    await ElMessageBox.confirm('确定要删除该菜单吗？', '提示', { type: 'warning' })
    await deleteMenu(data.id)
    ElMessage.success('删除成功')
    await fetchData()
    await permissionStore.loadMenuRoutes()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async valid => {
    if (!valid) return

    try {
      const data = { ...form }
      if (currentParent.value && !form.id) {
        data.parentId = currentParent.value.id
      }

      if (form.id) {
        await updateMenu(form.id, data)
        ElMessage.success('更新成功')
      } else {
        await createMenu(data)
        ElMessage.success('创建成功')
      }

      dialogVisible.value = false
      await fetchData()
      await permissionStore.loadMenuRoutes()
    } catch (error) {
      ElMessage.error('操作失败')
    }
  })
}

onMounted(fetchData)
</script>

<style scoped>
.menu-node {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  padding-right: var(--space-sm);
}

.menu-info {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  flex-wrap: wrap;
}

.menu-path,
.menu-permission {
  font-size: 12px;
  color: var(--text-muted);
  margin-left: var(--space-sm);
}

.menu-actions {
  display: flex;
  gap: var(--space-sm);
}
</style>
