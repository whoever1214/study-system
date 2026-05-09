<template>
  <div class="user-detail page-container">
    <div class="page-header">
      <h1 class="page-title">{{ isEdit ? '编辑用户' : '新增用户' }}</h1>
      <el-button @click="handleBack">返回</el-button>
    </div>

    <div class="content-card">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" :disabled="isEdit" placeholder="请输入用户名" />
        </el-form-item>

        <el-form-item label="密码" :prop="isEdit ? '' : 'password'">
          <el-input v-model="form.password" type="password" show-password placeholder="请输入密码" />
          <span class="form-tip" v-if="isEdit">留空则不修改密码</span>
        </el-form-item>

        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入姓名" />
        </el-form-item>

        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱" />
        </el-form-item>

        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号" />
        </el-form-item>

        <el-form-item label="角色" prop="role">
          <el-select v-model="form.role" placeholder="请选择角色">
            <el-option v-for="item in roles" :key="item.code" :label="item.name" :value="item.code" />
          </el-select>
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio label="active">启用</el-radio>
            <el-radio label="disabled">禁用</el-radio>
          </el-radio-group>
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
import { getUserDetail, createUser, updateUser } from '@/api/system/user'
import { getRoleList } from '@/api/system/role'
import { validateEmail, validatePhone } from '@/utils/validate'

const router = useRouter()
const route = useRoute()

const formRef = ref(null)
const loading = ref(false)
const roles = ref([])

const isEdit = computed(() => route.params.id !== '-1')

const form = reactive({
  username: '',
  password: '',
  name: '',
  email: '',
  phone: '',
  role: '',
  status: 'active',
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  email: [{ validator: validateEmail, trigger: 'blur' }],
  phone: [{ validator: validatePhone, trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
}

const fetchRoles = async () => {
  try {
    const res = await getRoleList()
    roles.value = res.data || []
  } catch (error) {
    ElMessage.error('获取角色列表失败')
  }
}

const fetchDetail = async () => {
  if (!isEdit.value) return
  try {
    const res = await getUserDetail(route.params.id)
    Object.assign(form, res.data)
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
      if (isEdit.value) {
        await updateUser(route.params.id, form)
        ElMessage.success('更新成功')
      } else {
        await createUser(form)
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
  await fetchRoles()
  await fetchDetail()
})
</script>

<style scoped>
.form-tip {
  font-size: 12px;
  color: var(--text-muted);
  margin-left: var(--space-sm);
}
</style>
