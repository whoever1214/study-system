<template>
  <div class="default-layout">
    <MainLayout>
      <router-view />
    </MainLayout>
  </div>
</template>

<script setup>
import MainLayout from '@/components/layout/MainLayout.vue'
</script>

<style scoped>
.default-layout {
  min-height: 100vh;
}
</style>
