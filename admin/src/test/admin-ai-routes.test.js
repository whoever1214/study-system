import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import router from '@/router'
import { setToken, setUser, clearAuth } from '@/utils/storage'
import { usePermissionStore } from '@/stores/permission'

describe('admin AI routes', () => {
  beforeEach(async () => {
    clearAuth()
    setActivePinia(createPinia())
    await router.push('/admin/login')
  })

  it('redirects unauthenticated users from AI monitor to login', async () => {
    await router.push('/admin/ai/monitor')

    expect(router.currentRoute.value.fullPath).toBe('/admin/login')
  })

  it('allows authenticated admins to access AI monitor, log, and chat pages', async () => {
    setToken('test-admin-token')
    setUser({
      id: 1,
      username: 'admin',
      permissions: ['ai:monitor:view', 'ai:log:view', 'ai:chat:test'],
    })

    const permissionStore = usePermissionStore()
    permissionStore.setPermissions(['ai:monitor:view', 'ai:log:view', 'ai:chat:test'])

    await router.push('/admin/ai/monitor')
    expect(router.currentRoute.value.fullPath).toBe('/admin/ai/monitor')

    await router.push('/admin/ai/log')
    expect(router.currentRoute.value.fullPath).toBe('/admin/ai/log')

    await router.push('/admin/ai/chat')
    expect(router.currentRoute.value.fullPath).toBe('/admin/ai/chat')
  })

  it('blocks users without AI log permission from accessing the AI log page', async () => {
    setToken('test-admin-token')
    setUser({
      id: 1,
      username: 'admin',
      permissions: ['ai:monitor:view'],
    })

    const permissionStore = usePermissionStore()
    permissionStore.setPermissions(['ai:monitor:view'])

    await router.push('/admin/dashboard')
    await router.push('/admin/ai/log')

    expect(router.currentRoute.value.fullPath).toBe('/admin/dashboard')
  })
})
