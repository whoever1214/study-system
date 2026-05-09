import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getUser } from '@/utils/storage'
import { getMenuList } from '@/api/system/menu'

export const usePermissionStore = defineStore('permission', () => {
  const routes = ref([])
  const permissions = ref(getUser()?.permissions || [])

  const setRoutes = (newRoutes) => {
    routes.value = newRoutes
  }

  const setPermissions = (newPermissions) => {
    permissions.value = newPermissions
  }

  const hasPermission = (permission) => {
    if (!permission) return true
    if (permissions.value.includes('*')) return true
    return permissions.value.includes(permission)
  }

  const filterMenuTree = (menus = []) => menus
    .map(menu => {
      const children = menu.children ? filterMenuTree(menu.children) : []
      const visible = hasPermission(menu.permission) || children.length > 0

      if (!visible) return null

      return {
        ...menu,
        children,
      }
    })
    .filter(Boolean)

  const loadMenuRoutes = async () => {
    const res = await getMenuList()
    const menuTree = res.data || []
    const filtered = filterMenuTree(menuTree)
    setRoutes(filtered)
    return filtered
  }

  return {
    routes,
    permissions,
    setRoutes,
    setPermissions,
    hasPermission,
    loadMenuRoutes,
  }
})
