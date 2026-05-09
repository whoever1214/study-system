<template>
  <div class="exam-student-score">
    <AppNavBar />
    <div class="page-container">
      <!-- 学生基本信息 -->
      <section class="section info-section">
        <DataCard>
          <div class="student-info">
            <div class="avatar">{{ student.name.charAt(0) }}</div>
            <div class="info-content">
              <h2 class="student-name">{{ student.name }}</h2>
              <div class="info-tags">
                <span class="tag">{{ student.class }}</span>
                <span class="tag">年级排名: 第{{ student.gradeRank }}名</span>
                <span class="tag">班级排名: 第{{ student.classRank }}名</span>
              </div>
            </div>
          </div>
        </DataCard>
      </section>

      <!-- 各科目成绩雷达图 -->
      <section class="section radar-section">
        <h3 class="section-title">各科目成绩雷达图</h3>
        <DataCard>
          <div class="radar-chart">
            <div class="radar-grid">
              <div v-for="(score, subject) in student.subjectScores" :key="subject" class="radar-item">
                <div class="radar-bar">
                  <div class="bar-fill" :style="{ height: (score.percent) + '%' }"></div>
                </div>
                <span class="subject-name">{{ subject }}</span>
                <span class="subject-score">{{ score.score }}分</span>
              </div>
            </div>
          </div>
        </DataCard>
      </section>

      <!-- 单科成绩详情 -->
      <section class="section detail-section">
        <h3 class="section-title">单科成绩详情</h3>
        <DataCard>
          <DataTable :columns="subjectColumns" :data="subjectDetails" row-key="subject" />
        </DataCard>
      </section>

      <!-- 成绩变化趋势 -->
      <section class="section trend-section">
        <h3 class="section-title">成绩变化趋势</h3>
        <DataCard>
          <div class="trend-chart">
            <div class="trend-bars">
              <div v-for="(exam, index) in student.trend" :key="index" class="trend-item">
                <div class="bar-container">
                  <div class="bar student" :style="{ height: (exam.studentScore) + '%' }"></div>
                  <div class="bar avg" :style="{ height: (exam.avgScore) + '%' }"></div>
                </div>
                <span class="exam-name">{{ exam.name }}</span>
                <div class="score-labels">
                  <span class="student-score">{{ exam.studentScore }}</span>
                  <span class="avg-score">{{ exam.avgScore }}</span>
                </div>
              </div>
            </div>
            <div class="trend-legend">
              <span class="legend-item"><span class="dot student"></span>学生分数</span>
              <span class="legend-item"><span class="dot avg"></span>班级平均</span>
            </div>
          </div>
        </DataCard>
      </section>

      <!-- 与平均分对比 -->
      <section class="section compare-section">
        <h3 class="section-title">与班级/年级平均分对比</h3>
        <DataCard>
          <div class="compare-chart">
            <div v-for="(data, subject) in student.compareData" :key="subject" class="compare-row">
              <span class="subject-name">{{ subject }}</span>
              <div class="compare-bars">
                <div class="bar-item">
                  <span class="bar-label">学生</span>
                  <div class="bar">
                    <div class="bar-fill student" :style="{ width: data.student + '%' }"></div>
                  </div>
                  <span class="bar-value">{{ data.student }}分</span>
                </div>
                <div class="bar-item">
                  <span class="bar-label">班级</span>
                  <div class="bar">
                    <div class="bar-fill class" :style="{ width: data.classAvg + '%' }"></div>
                  </div>
                  <span class="bar-value">{{ data.classAvg }}分</span>
                </div>
                <div class="bar-item">
                  <span class="bar-label">年级</span>
                  <div class="bar">
                    <div class="bar-fill grade" :style="{ width: data.gradeAvg + '%' }"></div>
                  </div>
                  <span class="bar-value">{{ data.gradeAvg }}分</span>
                </div>
              </div>
              <span class="diff" :class="data.diff > 0 ? 'positive' : 'negative'">
                {{ data.diff > 0 ? '+' : '' }}{{ data.diff }}分
              </span>
            </div>
          </div>
        </DataCard>
      </section>

      <!-- 错题索引 -->
      <section class="section wrong-section">
        <h3 class="section-title">错题索引</h3>
        <DataCard>
          <div class="wrong-list">
            <div v-for="(exam, index) in student.wrongQuestions" :key="index" class="wrong-item">
              <div class="exam-header">
                <span class="exam-name">{{ exam.examName }}</span>
                <span class="wrong-count">{{ exam.wrongCount }}题错误</span>
              </div>
              <div class="question-tags">
                <span v-for="q in exam.questions" :key="q" class="question-tag">第{{ q }}题</span>
              </div>
            </div>
          </div>
        </DataCard>
      </section>

      <!-- 操作按钮 -->
      <section class="section actions-section">
        <button class="btn btn-secondary">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M6 9V2h12v7"/>
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
            <rect x="6" y="14" width="12" height="8"/>
          </svg>
          打印
        </button>
        <button class="btn btn-primary">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          导出
        </button>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import AppNavBar from '../components/AppNavBar.vue'
import DataCard from '../components/DataCard.vue'
import DataTable from '../components/DataTable.vue'

// 学生数据
const student = ref({
  name: '张晓明',
  class: '高三(1)班',
  gradeRank: 15,
  classRank: 3,
  subjectScores: {
    '语文': { score: 85, percent: 85 },
    '数学': { score: 92, percent: 92 },
    '英语': { score: 88, percent: 88 },
    '物理': { score: 76, percent: 76 },
    '化学': { score: 82, percent: 82 },
    '生物': { score: 90, percent: 90 }
  },
  subjectDetails: [
    { subject: '语文', score: 85, classRank: 5, gradeRank: 20, status: '良好' },
    { subject: '数学', score: 92, classRank: 2, gradeRank: 8, status: '优秀' },
    { subject: '英语', score: 88, classRank: 3, gradeRank: 12, status: '优秀' },
    { subject: '物理', score: 76, classRank: 8, gradeRank: 35, status: '中等' },
    { subject: '化学', score: 82, classRank: 4, gradeRank: 18, status: '良好' },
    { subject: '生物', score: 90, classRank: 2, gradeRank: 10, status: '优秀' }
  ],
  trend: [
    { name: '月考1', studentScore: 78, avgScore: 80 },
    { name: '月考2', studentScore: 82, avgScore: 81 },
    { name: '期中', studentScore: 85, avgScore: 82 },
    { name: '周考1', studentScore: 80, avgScore: 79 },
    { name: '周考2', studentScore: 88, avgScore: 82 }
  ],
  compareData: {
    '语文': { student: 85, classAvg: 78, gradeAvg: 80, diff: 7 },
    '数学': { student: 92, classAvg: 82, gradeAvg: 85, diff: 10 },
    '英语': { student: 88, classAvg: 80, gradeAvg: 82, diff: 8 },
    '物理': { student: 76, classAvg: 75, gradeAvg: 78, diff: 1 },
    '化学': { student: 82, classAvg: 81, gradeAvg: 80, diff: 1 },
    '生物': { student: 90, classAvg: 83, gradeAvg: 85, diff: 7 }
  },
  wrongQuestions: [
    { examName: '第一周数学测验', wrongCount: 2, questions: [3, 6] },
    { examName: '二月月考', wrongCount: 3, questions: [2, 4, 5] },
    { examName: '期中考试', wrongCount: 1, questions: [3] }
  ]
})

const subjectColumns = [
  { key: 'subject', label: '科目' },
  { key: 'score', label: '分数' },
  { key: 'classRank', label: '班级排名' },
  { key: 'gradeRank', label: '年级排名' },
  { key: 'status', label: '评级' }
]
</script>

<style scoped>
.exam-student-score { min-height: 100vh; }
.page-container { max-width: 1200px; margin: 0 auto; padding: var(--space-lg); }
.section { margin-bottom: var(--space-xl); }
.section-title { font-size: 18px; font-weight: 600; color: var(--text-primary); margin-bottom: var(--space-md); }

/* 学生信息 */
.student-info { display: flex; align-items: center; gap: var(--space-xl); padding: var(--space-lg); }
.avatar { width: 80px; height: 80px; border-radius: 50%; background: linear-gradient(135deg, var(--primary), var(--primary-light)); display: flex; align-items: center; justify-content: center; color: white; font-size: 32px; font-weight: 600; }
.info-content { flex: 1; }
.student-name { font-size: 24px; font-weight: 700; color: var(--text-primary); margin-bottom: var(--space-sm); }
.info-tags { display: flex; gap: var(--space-md); }
.tag { padding: 4px 12px; background: rgba(93, 156, 236, 0.1); color: var(--primary); border-radius: var(--radius-sm); font-size: 13px; }

/* 雷达图替代 */
.radar-chart { padding: var(--space-lg); }
.radar-grid { display: flex; justify-content: space-around; }
.radar-item { display: flex; flex-direction: column; align-items: center; gap: var(--space-sm); }
.radar-bar { width: 50px; height: 120px; background: rgba(0,0,0,0.05); border-radius: var(--radius-sm); display: flex; align-items: flex-end; }
.bar-fill { width: 100%; background: linear-gradient(to top, var(--primary), var(--primary-light)); border-radius: var(--radius-sm); min-height: 20px; }
.subject-name { font-size: 13px; color: var(--text-secondary); }
.subject-score { font-size: 14px; font-weight: 600; color: var(--text-primary); }

/* 趋势图 */
.trend-chart { padding: var(--space-lg); }
.trend-bars { display: flex; justify-content: space-around; height: 200px; border-bottom: 2px solid var(--glass-border); padding-bottom: var(--space-md); }
.trend-item { display: flex; flex-direction: column; align-items: center; gap: var(--space-xs); }
.bar-container { width: 60px; height: 150px; display: flex; justify-content: space-around; align-items: flex-end; }
.bar { width: 20px; border-radius: var(--radius-sm) var(--radius-sm) 0 0; }
.bar.student { background: var(--primary); }
.bar.avg { background: #95a5a6; }
.exam-name { font-size: 12px; color: var(--text-muted); }
.score-labels { display: flex; flex-direction: column; align-items: center; font-size: 10px; }
.student-score { color: var(--primary); font-weight: 600; }
.avg-score { color: #95a5a6; }
.trend-legend { display: flex; justify-content: center; gap: var(--space-xl); margin-top: var(--space-lg); }
.legend-item { display: flex; align-items: center; gap: var(--space-xs); font-size: 13px; color: var(--text-muted); }
.dot { width: 12px; height: 12px; border-radius: 50%; }
.dot.student { background: var(--primary); }
.dot.avg { background: #95a5a6; }

/* 对比图 */
.compare-chart { padding: var(--space-md); }
.compare-row { display: flex; align-items: center; padding: var(--space-md) 0; border-bottom: 1px solid var(--glass-border); }
.compare-row:last-child { border: none; }
.compare-row .subject-name { width: 60px; font-weight: 600; color: var(--text-primary); }
.compare-bars { flex: 1; display: flex; flex-direction: column; gap: var(--space-xs); }
.bar-item { display: flex; align-items: center; gap: var(--space-sm); }
.bar-label { width: 35px; font-size: 11px; color: var(--text-muted); }
.bar { flex: 1; height: 12px; background: rgba(0,0,0,0.05); border-radius: 6px; overflow: hidden; }
.bar-fill { height: 100%; border-radius: 6px; }
.bar-fill.student { background: var(--primary); }
.bar-fill.class { background: #9b59b6; }
.bar-fill.grade { background: #f39c12; }
.bar-value { width: 35px; font-size: 12px; color: var(--text-secondary); text-align: right; }
.diff { width: 60px; text-align: right; font-weight: 600; font-size: 13px; }
.diff.positive { color: #27ae60; }
.diff.negative { color: #e74c3c; }

/* 错题 */
.wrong-list { display: flex; flex-direction: column; gap: var(--space-md); }
.wrong-item { padding: var(--space-md); background: rgba(231, 76, 60, 0.05); border-radius: var(--radius-md); border-left: 3px solid #e74c3c; }
.exam-header { display: flex; justify-content: space-between; margin-bottom: var(--space-sm); }
.exam-name { font-weight: 600; color: var(--text-primary); }
.wrong-count { color: #e74c3c; font-size: 13px; }
.question-tags { display: flex; gap: var(--space-sm); flex-wrap: wrap; }
.question-tag { padding: 4px 10px; background: rgba(231, 76, 60, 0.1); color: #e74c3c; border-radius: var(--radius-sm); font-size: 12px; }

/* 按钮 */
.actions-section { display: flex; justify-content: flex-end; gap: var(--space-md); }
.btn svg { width: 16px; height: 16px; }

@media (max-width: 768px) { .student-info { flex-direction: column; text-align: center; } .radar-grid { flex-wrap: wrap; gap: var(--space-lg); } }
</style>
