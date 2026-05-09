<template>
  <header class="student-nav glass-card">
    <div class="nav-left">
      <span class="brand">智慧教学平台 · 学生端</span>
    </div>
    <nav class="nav-links">
      <router-link to="/" class="nav-link">首页</router-link>
      <router-link to="/reports" class="nav-link">成绩报告</router-link>
      <router-link to="/error-book" class="nav-link">错题本</router-link>
      <router-link to="/tasks" class="nav-link">学习任务</router-link>
      <router-link to="/profile" class="nav-link">个人中心</router-link>
    </nav>
  </header>
</template>

<script setup>
</script>

<style scoped>
.student-nav {
  max-width: 1400px;
  margin: 16px auto 0;
  padding: var(--space-md) var(--space-lg);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.brand {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
}

.nav-links {
  display: flex;
  gap: var(--space-md);
}

.nav-link {
  font-size: 14px;
  color: var(--text-secondary);
  text-decoration: none;
  padding: 4px 8px;
  border-radius: var(--radius-sm);
  transition: background 0.2s ease, color 0.2s ease;
}

.nav-link.router-link-active {
  color: var(--primary);
  background: rgba(93, 156, 236, 0.12);
}

.nav-link:hover {
  color: var(--primary);
}
</style>
