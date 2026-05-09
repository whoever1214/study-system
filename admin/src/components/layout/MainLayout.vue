<template>
  <div class="main-layout">
    <div :class="['sidebar-wrapper', { 'is-collapse': isCollapse }]">
      <Sidebar :is-collapse="isCollapse" />
    </div>
    <div class="main-content-wrapper">
      <Header :is-collapse="isCollapse" @toggle="toggleSidebar" />
      <div class="content-area">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import Sidebar from './Sidebar.vue'
import Header from './Header.vue'

const isCollapse = ref(false)

const toggleSidebar = () => {
  isCollapse.value = !isCollapse.value
}
</script>

<style scoped>
.main-layout {
  display: flex;
  min-height: 100vh;
}

.sidebar-wrapper {
  width: var(--sidebar-width);
  transition: width 0.3s;
  overflow: hidden;
}

.sidebar-wrapper.is-collapse {
  width: 64px;
}

.main-content-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.content-area {
  flex: 1;
  overflow-y: auto;
  background: var(--gradient-bg);
}
</style>
