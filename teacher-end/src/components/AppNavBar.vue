<template>
  <header class="navbar glass-card">
    <div class="navbar-content">
      <div class="navbar-left">
        <h1 class="logo">智慧教学平台</h1>
      </div>
      <nav class="navbar-menu">
        <router-link 
          v-for="item in menuItems" 
          :key="item.path" 
          :to="item.path"
          class="nav-item"
          :class="{ active: isActive(item.path) }"
        >
          {{ item.name }}
        </router-link>
      </nav>
      <div class="navbar-right">
        <slot name="userInfo"></slot>
      </div>
    </div>
  </header>
</template>

<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()

const menuItems = [
  { name: '首页', path: '/' },
  { name: '教学监管', path: '/monitor' },
  { name: '测试报告', path: '/report' },
  { name: '精准教学', path: '/teaching' },
  { name: '考试阅卷', path: '/grading' },
  { name: '作业报告', path: '/homework-report' },
  { name: '作业发布', path: '/homework-publish' },
  { name: '个人中心', path: '/personal-center' }
]

const isActive = (path) => {
  if (path === '/') {
    return route.path === '/'
  }
  return route.path.startsWith(path)
}
</script>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 100;
  margin: var(--space-md);
  padding: 0;
}

.navbar-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-md) var(--space-lg);
}

.navbar-left {
  flex-shrink: 0;
}

.logo {
  font-size: 20px;
  font-weight: 700;
  color: var(--primary);
  margin: 0;
}

.navbar-menu {
  display: flex;
  gap: var(--space-xs);
  flex: 1;
  justify-content: center;
}

.nav-item {
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius-md);
  text-decoration: none;
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 500;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.nav-item:hover {
  background: rgba(93, 156, 236, 0.1);
  color: var(--primary);
}

.nav-item.active {
  background: var(--primary);
  color: white;
}

.navbar-right {
  flex-shrink: 0;
}
</style>
