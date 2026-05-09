<template>
  <el-menu
    :default-active="activeMenu"
    :default-openeds="defaultOpeneds"
    class="sidebar-menu"
    background-color="transparent"
    text-color="#2C3E50"
    active-text-color="#5D9CEC"
    :collapse="isCollapse"
    router
  >
    <template v-for="menu in menuTree" :key="menu.id">
      <el-menu-item v-if="!menu.children?.length && menu.path" :index="menu.path">
        <el-icon v-if="getResolvedIcon(menu.icon)"><component :is="getResolvedIcon(menu.icon)" /></el-icon>
        <template #title>{{ menu.name }}</template>
      </el-menu-item>

      <el-sub-menu v-else :index="String(menu.id)">
        <template #title>
          <el-icon v-if="getResolvedIcon(menu.icon)"><component :is="getResolvedIcon(menu.icon)" /></el-icon>
          <span>{{ menu.name }}</span>
        </template>

        <el-menu-item v-for="child in menu.children" :key="child.id" :index="child.path || String(child.id)">
          <el-icon v-if="getResolvedIcon(child.icon)"><component :is="getResolvedIcon(child.icon)" /></el-icon>
          <template #title>{{ child.name }}</template>
        </el-menu-item>
      </el-sub-menu>
    </template>
  </el-menu>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import { storeToRefs } from 'pinia'
import { usePermissionStore } from '@/stores/permission'

defineProps({
  isCollapse: {
    type: Boolean,
    default: false
  }
})

const route = useRoute()
const permissionStore = usePermissionStore()
const { routes: menuTree } = storeToRefs(permissionStore)

const iconCache = new Map()

const activeMenu = computed(() => route.path)
const defaultOpeneds = computed(() => {
  const matchedPaths = new Set(route.matched.map(item => item.path))
  return menuTree.value
    .filter(item => item.children?.some(child => matchedPaths.has(child.path)))
    .map(item => String(item.id))
})

const getResolvedIcon = iconName => {
  if (!iconName) return null
  if (!iconCache.has(iconName)) {
    iconCache.set(iconName, ElementPlusIconsVue[iconName] || null)
  }
  return iconCache.get(iconName)
}

onMounted(() => {
  if (!menuTree.value.length && permissionStore.permissions.length) {
    permissionStore.loadMenuRoutes()
  }
})
</script>

<style scoped>
.sidebar-menu {
  border: none;
  height: 100%;
  background: var(--glass-bg);
}

.el-menu-item,
.el-sub-menu__title {
  height: 50px;
  line-height: 50px;
}

.el-menu-item:hover,
.el-sub-menu__title:hover {
  background: rgba(93, 156, 236, 0.1);
}

.el-menu--inline {
  background: transparent;
}
</style>
