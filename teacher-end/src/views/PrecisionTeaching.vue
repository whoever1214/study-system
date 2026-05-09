<template>
  <div class="precision-teaching">
    <!-- 顶部导航 -->
    <AppNavBar />

    <div class="page-container">
      <!-- 空索引占位 -->
      <section class="section placeholder-section">
        <DataCard>
          <div class="placeholder-content">
            <div class="placeholder-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
              </svg>
            </div>
            <h3 class="placeholder-title">精准教学</h3>
            <p class="placeholder-desc">功能开发中，敬请期待...</p>
            <div class="placeholder-features">
              <div class="feature-item">
                <span class="feature-dot"></span>
                <span>学情分析</span>
              </div>
              <div class="feature-item">
                <span class="feature-dot"></span>
                <span>个性化推荐</span>
              </div>
              <div class="feature-item">
                <span class="feature-dot"></span>
                <span>智能推送</span>
              </div>
            </div>
          </div>
        </DataCard>
      </section>
    </div>
  </div>
</template>

<script setup>
import AppNavBar from '../components/AppNavBar.vue'
import DataCard from '../components/DataCard.vue'
</script>

<style scoped>
.precision-teaching {
  min-height: 100vh;
}

.page-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: var(--space-lg);
}

.placeholder-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--space-xl) * 2;
  text-align: center;
}

.placeholder-icon {
  width: 80px;
  height: 80px;
  margin-bottom: var(--space-lg);
  color: var(--primary-light);
  opacity: 0.5;
}

.placeholder-icon svg {
  width: 100%;
  height: 100%;
}

.placeholder-title {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: var(--space-sm);
}

.placeholder-desc {
  font-size: 14px;
  color: var(--text-muted);
  margin-bottom: var(--space-xl);
}

.placeholder-features {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.feature-item {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  font-size: 14px;
  color: var(--text-secondary);
}

.feature-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--primary-light);
}
</style>
