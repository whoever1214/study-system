<template>
  <router-view />
</template>

<script setup>
import { onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { usePermissionStore } from '@/stores/permission'

const userStore = useUserStore()
const permissionStore = usePermissionStore()

onMounted(() => {
  if (userStore.token) {
    userStore.getCurrentUser()
  } else {
    permissionStore.setRoutes([])
  }
})
</script>

<style>
#app {
  min-height: 100vh;
}
</style>
