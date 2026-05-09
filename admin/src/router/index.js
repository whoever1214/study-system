import { createRouter, createWebHistory } from 'vue-router'
import { getToken } from '@/utils/storage'
import { usePermissionStore } from '@/stores/permission'

const routes = [
  {
    path: '/admin/login',
    name: 'Login',
    component: () => import('@/views/auth/Login.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/admin',
    component: () => import('@/layouts/DefaultLayout.vue'),
    redirect: '/admin/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/Dashboard.vue'),
        meta: { title: '首页' }
      },
      {
        path: 'system/user',
        name: 'UserList',
        component: () => import('@/views/system/user/UserList.vue'),
        meta: { title: '用户管理' }
      },
      {
        path: 'system/user/:id',
        name: 'UserDetail',
        component: () => import('@/views/system/user/UserDetail.vue'),
        meta: { title: '用户详情' }
      },
      {
        path: 'system/role',
        name: 'RoleList',
        component: () => import('@/views/system/role/RoleList.vue'),
        meta: { title: '角色管理' }
      },
      {
        path: 'system/role/:id',
        name: 'RoleDetail',
        component: () => import('@/views/system/role/RoleDetail.vue'),
        meta: { title: '角色详情' }
      },
      {
        path: 'system/menu',
        name: 'MenuList',
        component: () => import('@/views/system/menu/MenuList.vue'),
        meta: { title: '菜单管理' }
      },
      {
        path: 'settings/api-keys',
        name: 'ApiKeysSettings',
        component: () => import('@/views/settings/ApiKeysView.vue'),
        meta: { title: 'API Keys', permission: 'ai:provider:read' }
      },
      {
        path: 'ai/prompt',
        name: 'PromptList',
        component: () => import('@/views/ai/prompt/PromptList.vue'),
        meta: { title: 'Prompt 模板', permission: 'ai:prompt:read' }
      },
      {
        path: 'ai/binding',
        name: 'BindingList',
        component: () => import('@/views/ai/binding/BindingList.vue'),
        meta: { title: '场景绑定', permission: 'ai:binding:read' }
      },
      {
        path: 'ai/monitor',
        name: 'MonitorDashboard',
        component: () => import('@/views/ai/monitor/MonitorDashboard.vue'),
        meta: { title: 'AI 监控', permission: 'ai:monitor:view' }
      },
      {
        path: 'ai/log',
        name: 'LogList',
        component: () => import('@/views/ai/log/LogList.vue'),
        meta: { title: '调用日志', permission: 'ai:log:view' }
      },
      {
        path: 'ai/chat',
        name: 'ChatTest',
        component: () => import('@/views/ai/chat/ChatView.vue'),
        meta: { title: 'AI 测试', permission: 'ai:chat:test' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  document.title = `${to.meta.title || '管理端'} - 智慧教学平台`

  if (to.path === '/admin/login') {
    next()
    return
  }

  const token = getToken()
  if (!token) {
    next('/admin/login')
    return
  }

  const permissionStore = usePermissionStore()
  if (to.meta?.permission && !permissionStore.hasPermission(to.meta.permission)) {
    next('/admin/dashboard')
    return
  }

  next()
})

export default router
