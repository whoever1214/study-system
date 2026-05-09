<template>
  <div class="role-detail page-container">
    <div class="page-header">
      <h1 class="page-title">{{ isEdit ? '编辑角色' : '新增角色' }}</h1>
      <el-button @click="handleBack">返回</el-button>
    </div>

    <div class="content-card">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="角色代码" prop="code">
          <el-input v-model="form.code" :disabled="isEdit" placeholder="请输入角色代码" />
        </el-form-item>

        <el-form-item label="角色名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入角色名称" />
        </el-form-item>

        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入描述" />
        </el-form-item>

        <el-form-item label="权限配置" prop="permissions">
          <el-tree
            ref="treeRef"
            :data="permissionTree"
            :props="{ label: 'name', children: 'children' }"
            node-key="id"
            show-checkbox
            default-expand-all
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="loading" @click="handleSubmit">保存</el-button>
          <el-button @click="handleBack">取消</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getRoleDetail, createRole, updateRole } from '@/api/system/role'
import { getPermissionTree } from '@/api/system/permission'

const router = useRouter()
const route = useRoute()

const formRef = ref(null)
const treeRef = ref(null)
const loading = ref(false)
const permissionTree = ref([])

const isEdit = computed(() => route.params.id !== '-1')

const form = reactive({
  code: '',
  name: '',
  description: '',
  permissions: [],
})

const rules = {
  code: [{ required: true, message: '请输入角色代码', trigger: 'blur' }],
  name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
}

const applyCheckedKeys = () => {
  if (treeRef.value && Array.isArray(form.permissions)) {
    treeRef.value.setCheckedKeys(form.permissions)
  }
}

const fetchPermissionOptions = async () => {
  try {
    const res = await getPermissionTree()
    permissionTree.value = res.data || []
    applyCheckedKeys()
  } catch (error) {
    ElMessage.error('获取权限树失败')
  }
}

const fetchDetail = async () => {
  if (!isEdit.value) return
  try {
    const res = await getRoleDetail(route.params.id)
    Object.assign(form, res.data)
    applyCheckedKeys()
  } catch (error) {
    ElMessage.error('获取详情失败')
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async valid => {
    if (!valid) return

    loading.value = true
    try {
      const checkedKeys = treeRef.value?.getCheckedKeys() || []
      const data = { ...form, permissions: checkedKeys }

      if (isEdit.value) {
        await updateRole(route.params.id, data)
        ElMessage.success('更新成功')
      } else {
        await createRole(data)
        ElMessage.success('创建成功')
      }
      handleBack()
    } catch (error) {
      ElMessage.error(isEdit.value ? '更新失败' : '创建失败')
    } finally {
      loading.value = false
    }
  })
}

const handleBack = () => {
  router.back()
}

onMounted(async () => {
  await fetchPermissionOptions()
  await fetchDetail()
})
</script>
