import { defineStore } from 'pinia'
import { ref } from 'vue'
import { login as loginApi, getCurrentUser as getUserApi, logout as logoutApi } from '@/api/auth'
import { setToken, setUser, getToken, getUser, clearAuth } from '@/utils/storage'
import { usePermissionStore } from '@/stores/permission'

export const useUserStore = defineStore('user', () => {
  const token = ref(getToken() || '')
  const userInfo = ref(getUser())

  const login = async (credentials) => {
    const permissionStore = usePermissionStore()
    const res = await loginApi(credentials)
    token.value = res.data.token
    userInfo.value = res.data.user
    setToken(res.data.token)
    setUser(res.data.user)
    permissionStore.setPermissions(res.data.user.permissions || [])
    await permissionStore.loadMenuRoutes()
    return res
  }

  const getCurrentUser = async () => {
    const permissionStore = usePermissionStore()
    if (!token.value) return null
    try {
      const res = await getUserApi()
      userInfo.value = res.data
      setUser(res.data)
      permissionStore.setPermissions(res.data.permissions || [])
      await permissionStore.loadMenuRoutes()
      return res.data
    } catch (error) {
      logout()
      return null
    }
  }

  const logout = async () => {
    const permissionStore = usePermissionStore()
    try {
      if (token.value) {
        await logoutApi()
      }
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      token.value = ''
      userInfo.value = null
      permissionStore.setRoutes([])
      permissionStore.setPermissions([])
      clearAuth()
    }
  }

  return {
    token,
    userInfo,
    login,
    getCurrentUser,
    logout
  }
})
