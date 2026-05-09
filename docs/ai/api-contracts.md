# 智慧教学平台 · 接口契约（教师端 + 学生端当前前端实现对照）

> 本文档基于现有前端实现（教师端 `teacher-end/src/services/api.js`、学生端 `student-end/src/services/api.js`）以及当前后端路由形态整理，用于后端与多端（学生端 / 教师端 / admin 端）对齐。
> 说明：当前真实后端接口已经落地，但教师端前端 `teacher-end/src/services/api.js` 仍主要停留在 mock/service 语义，因此本文档同时保留“前端使用契约”和“后端实际路径”两个视角。

> 2026-04-26 补充：学生端 `student-end/src/services/api.js` 已切到真实 HTTP 请求；开发态默认通过 `student-end/vite.config.js` 将 `/api` 代理到学生后端 `http://localhost:5053`。教师端开发态默认通过 `teacher-end/vite.config.js` 将 `/api` 代理到教师后端 `http://localhost:5055`。Admin 端开发态默认通过 `admin/vite.config.js` 将 `/api` 代理到管理后端 `http://localhost:5051`。

---

## 1. 通用约定

- 基础 URL 占位：`/api`（最终由后端或 API Gateway 决定）
- 返回结构：
  - 当前前端中：有的接口直接返回数据结构，有的返回 `{ list, total }`。
  - 当前后端已经统一为 `{ code, message, data }` 包裹风格，但教师端前端尚未全面切换到真实 HTTP 请求。

当前建议：
- 对外统一：`{ code: number, message: string, data: T }`
- 教师端后续切真实接口时，优先在 `teacher-end/src/services/api.js` 里完成解包与字段兼容，不直接改页面结构。
- 当前文档仍以“前端真实使用字段”为准，便于兼容现有页面。

---

## 2. 用户与班级

### 2.1 获取当前登录教师信息

- 对应前端函数：`fetchCurrentUser()`
- 请求：
  - `GET /me`
  - Headers：应带认证信息（JWT / Session 等），由后端校验。

- 响应示例（当前 mock）：

```jsonc
{
  "name": "张老师",
  "school": "市第一中学",
  "grade": "高三",
  "subject": "数学",
  "class": "高三(1)班"
}
```

> 说明：目前无显式 `id`、`avatarUrl` 等字段，后续可在不破坏现有使用前提下扩展。

---

### 2.2 班级活跃指数列表

- 对应前端函数：`fetchClassActivity(params?)`
- 请求：
  - `GET /classes/activity`
  - Query 参数（预留，当前前端未使用，可用于后续过滤）：
    - `academicYear?: string`
    - `semester?: string`
    - `grade?: string`
    - `subject?: string`

- 响应示例：

```jsonc
[
  {
    "rank": 1,
    "class": "高三(1)班",
    "onlineCount": 45,
    "handCount": 12,
    "practiceCount": 8,
    "completion": 95
  }
]
```

> 使用处：
> - 首页 HomePage 班级学情表格
> - TeachingMonitor 页面「班级活跃指数」模块

---

## 3. 首页 Dashboard 总览

### 3.1 考试学情概览

- 对应前端函数：`fetchDashboardSummary()`
- 请求：
  - `GET /dashboard/summary`
  - Query（可选）：例如 `academicYear` / `semester`，后续可按需要补充。

- 响应示例：

```jsonc
{
  "totalExams": 156,     // 总考试次数
  "avgScore": 89.5,      // 平均分
  "passRate": 95,        // 及格率（百分比）
  "excellentCount": 32   // 优秀人数
}
```

> 教师端前端当前仍写死在本地 service；后端已经具备 `GET /dashboard/summary` 对应能力，后续前端切换时应直接复用该路径。
> 使用处：首页顶部「考试学情分析」四张统计卡片。

---

## 4. 考试与报告（TestReport 页面）

### 4.1 获取考试筛选选项

- 对应前端函数：`fetchExamFilters()`
- 请求：
  - `GET /exams/filters`

- 响应示例：

```jsonc
{
  "academicYears": ["2025-2026", "2024-2025", "2023-2024"],
  "semesters": ["第一学期", "第二学期"],
  "grades": ["高一", "高二", "高三"],
  "classes": ["高三(1)班", "高三(2)班", "高三(3)班", "高三(4)班", "高三(5)班", "高三(6)班"],
  "subjects": ["语文", "数学", "英语", "物理", "化学", "生物"],
  "reportTypes": ["全部", "周考", "月考", "期中", "期末"]
}
```

> 使用处：TestReport 页面通过 `FilterBar` 渲染学年/学期/年级/班级/学科/报告类型过滤项。

---

### 4.2 获取考试列表

- 对应前端函数：`fetchExamList(params)`
- 请求：
  - `GET /exams`
  - Query 参数：

```ts
interface ExamListQuery {
  academicYear?: string
  semester?: string
  grade?: string
  class?: string | string[]  // FilterBar 支持 multi-select
  subject?: string
  reportType?: string        // '全部' | '周考' | '月考' | '期中' | '期末' ...
}
```

- 响应示例（当前实现）：

```jsonc
{
  "list": [
    {
      "id": 1,
      "category": "周考",                 // 周考/月考/期中/期末
      "name": "第一周数学测验",
      "examTime": "2026-03-10 14:00",
      "generateTime": "2026-03-10 16:30",
      "class": "高三(1)班",
      "subject": "数学",
      "status": "阅卷进行中"              // 文案状态，StatusBadge 使用
    }
  ],
  "total": 5
}
```

- 当前 mock 中的过滤逻辑（后端应实现相同语义）：
  - `grade`：若存在，则 `t.class.includes(grade)`
  - `subject`：若存在，则 `t.subject === subject`
  - `reportType`：若存在且不为 `'全部'`，则 `t.category === reportType`

> 使用处：TestReport 列表卡片数据源。

---

## 5. 练习与校本卷（TeachingMonitor 页面）

> 练习/校本卷相关接口目前用于教师端「教学监管」页面中的练习明细/校本卷明细/月度统计等视图。

### 5.1 练习列表

- 对应前端函数：`fetchPracticeList(params?)`
- 请求：
  - `GET /practices`
  - Query：预留（学年/班级/学科等），当前前端未使用。

- 响应示例：

```jsonc
[
  {
    "id": 1,
    "name": "第一周数学测验",
    "publishTime": "2026-03-10 14:30",
    "submitCount": 45,
    "totalCount": 50,
    "completion": 90
  }
]
```

> 使用处：TeachingMonitor 页面「练习 · 查看明细」抽屉中的练习列表。

---

### 5.2 练习详情

- 对应前端函数：`fetchPracticeDetail(id)`
- 请求：
  - `GET /practices/{practiceId}`

- 响应示例：

```jsonc
{
  "name": "第一周数学测验",
  "publishTime": "2026-03-10 14:30",
  "submitCount": 45,
  "totalCount": 50,
  "completion": 90,
  "classStats": {
    "total": 50,
    "avgScore": 82.5,
    "maxScore": 98,
    "minScore": 65,
    "excellentRate": 35,
    "passRate": 92
  },
  "weakPoints": [
    { "name": "函数单调性", "wrongCount": 12, "errorRate": 24 },
    { "name": "导数应用", "wrongCount": 18, "errorRate": 36 }
  ],
  "questions": [
    { "no": 1, "type": "选择题", "topic": "集合运算", "accuracy": 92 },
    { "no": 2, "type": "填空题", "topic": "函数图像", "accuracy": 78 }
  ]
}
```

> 使用处：TeachingMonitor 抽屉中的练习详情，包括班级总体情况、薄弱知识点、各题正答率等模块。

---

### 5.3 练习月度统计

- 对应前端函数：`fetchPracticeMonthly(params?)`
- 请求：
  - `GET /practices/monthly`
  - Query：预留（学年、班级等），当前前端未传参。

- 响应示例：

```jsonc
{
  "months": ["9月", "10月", "11月", "12月", "1月", "2月", "3月"],
  "data": [
    { "month": "9月", "count": 8, "participation": 95, "avgScore": 80.5 },
    { "month": "10月", "count": 10, "participation": 92, "avgScore": 82.3 }
  ]
}
```

> 使用处：TeachingMonitor 中「练习 · 月度情况」抽屉的表格视图与柱状图视图，以及右下角统计汇总（总练习次数、平均参与率、平均分）。

---

### 5.4 校本卷列表

- 对应前端函数：`fetchSchoolPaperList(params?)`
- 请求：
  - `GET /school-papers`

- 响应示例：

```jsonc
[
  {
    "id": 1,
    "name": "校本卷 - 函数专题",
    "publishTime": "2026-03-05 10:00",
    "submitCount": 48,
    "totalCount": 50,
    "completion": 96
  }
]
```

> 使用处：TeachingMonitor 中「校本卷 · 查看明细」抽屉的列表部分。

---

### 5.5 校本卷详情

- 对应前端函数：`fetchSchoolPaperDetail(id)`
- 请求：
  - `GET /school-papers/{id}`

- 响应示例：

```jsonc
{
  "name": "校本卷 - 函数专题",
  "publishTime": "2026-03-05 10:00",
  "submitCount": 48,
  "totalCount": 50,
  "completion": 96,
  "classStats": {
    "total": 50,
    "avgScore": 86.2,
    "maxScore": 100,
    "minScore": 58,
    "excellentRate": 42,
    "passRate": 96
  },
  "weakPoints": [
    { "name": "复合函数", "wrongCount": 14, "errorRate": 29 },
    { "name": "函数零点", "wrongCount": 10, "errorRate": 21 }
  ],
  "questions": [
    { "no": 1, "type": "选择题", "topic": "函数概念", "accuracy": 94 },
    { "no": 2, "type": "填空题", "topic": "函数定义域", "accuracy": 86 }
  ]
}
```

> 使用处：TeachingMonitor 中校本卷详情抽屉，与练习详情结构基本一致。

---

## 6. 作业（HomeworkReport / HomeworkPublish）

### 6.1 作业报告列表

- 对应前端函数：`fetchHomeworkReports(params)`
- 请求：
  - `GET /homeworks/reports`
  - Query：

```ts
interface HomeworkReportQuery {
  grade?: string  // 班级年级，例如 "高三"；可为 "全部"
}
```

- 响应示例：

```jsonc
{
  "list": [
    {
      "id": 1,
      "name": "课后作业 - 三角函数",
      "grade": "高三",
      "creator": "张老师",
      "publishTime": "2026-03-10 10:00",
      "subject": "数学",
      "status": "已结束"
    }
  ],
  "total": 4
}
```

- 过滤规则（当前 mock 实现）：
  - 若 `grade` 存在且不为 `'全部'`，则仅保留 `h.grade === grade` 的记录。

> 使用处：HomeworkReport 页面（作业报告列表）。

---

### 6.2 作业发布列表

- 对应前端函数：`fetchHomeworkPublishList(params)`
- 请求：
  - `GET /homeworks/publish`
  - Query：

```ts
interface HomeworkPublishQuery {
  subject?: string       // '全部' | 某学科
  type?: string          // 作业类型，如 '课后作业' | '校本作业'
  status?: string        // '全部' | '待发布' | '已发布' | '草稿'
}
```

- 响应示例：

```jsonc
{
  "list": [
    {
      "id": 1,
      "name": "课后作业 - 概率统计",
      "grade": "高三",
      "subject": "数学",
      "creator": "张老师",
      "publishTime": "2026-03-12 10:00",
      "type": "课后作业",
      "status": "待发布"
    }
  ],
  "total": 4
}
```

- 过滤规则（当前 mock 实现）：
  - 若 `subject` 存在且不为 `'全部'`，则 `h.subject === subject`
  - 若 `type` 存在，则 `h.type === type`
  - 若 `status` 存在且不为 `'全部'`，则 `h.status === status`

> 使用处：HomeworkPublish 页面（作业发布列表及筛选）。

---

## 7. 学生端（student-end 当前实现）

> 当前 student-end 已经建立独立的 `services/api.js`，并已切到真实 HTTP 请求；以下内容描述的是学生端目前已经实际用到的前端契约。

### 7.1 成绩报告筛选

- 对应前端函数：`fetchReportFilters()`
- 请求：
  - `GET /student/reports/filters`

- 响应示例：

```jsonc
{
  "academicYears": ["2025-2026", "2024-2025"],
  "subjects": ["全部", "语文", "数学", "英语", "物理", "化学"]
}
```

> 使用处：`student-end/src/views/ReportCenter.vue`

---

### 7.2 成绩报告列表

- 对应前端函数：`fetchReportList(filters)`
- 请求：
  - `GET /student/reports`
  - Query：

```ts
interface StudentReportQuery {
  academicYear?: string
  subject?: string
}
```

- 响应示例：

```jsonc
{
  "list": [
    {
      "id": 1,
      "examName": "高三上学期第二次月考",
      "subject": "数学",
      "examTime": "2026-03-18 09:00",
      "score": 122,
      "scoreRate": "班级前 15%",
      "status": "已出报告",
      "summary": "函数与数列表现稳定，导数综合题仍有提升空间。"
    }
  ],
  "total": 3
}
```

---

### 7.3 成绩报告详情

- 对应前端函数：`fetchReportDetail(id)`
- 请求：
  - `GET /student/reports/{reportId}`

- 响应示例：

```jsonc
{
  "id": 1,
  "examName": "高三上学期第二次月考",
  "subject": "数学",
  "examTime": "2026-03-18 09:00",
  "score": 122,
  "scoreRate": "班级前 15%",
  "status": "已出报告",
  "summary": "函数与数列表现稳定，导数综合题仍有提升空间。",
  "originalScore": {
    "total": 150,
    "objective": 68,
    "subjective": 54
  },
  "analysisHighlights": [
    "选择题整体正确率较高，基础知识掌握稳定。"
  ],
  "weakPoints": ["导数综合", "分类讨论"],
  "nextActions": ["查看试题解析", "进入错题本复盘本次考试错题"]
}
```

> 使用处：`student-end/src/views/ReportDetail.vue`

---

### 7.4 错题本筛选

- 对应前端函数：`fetchErrorBookFilters()`
- 请求：
  - `GET /student/error-book/filters`

- 响应示例：

```jsonc
{
  "subjects": ["全部", "语文", "数学", "英语", "物理", "化学"],
  "sources": ["全部", "考试", "作业", "练习"]
}
```

---

### 7.5 错题本列表

- 对应前端函数：`fetchErrorQuestionList(filters)`
- 请求：
  - `GET /student/error-book`
  - Query：

```ts
interface ErrorBookQuery {
  reportId?: string | number
  subject?: string
  sourceType?: string
}
```

- 响应示例：

```jsonc
{
  "list": [
    {
      "id": 1,
      "questionId": 2,
      "subject": "数学",
      "sourceType": "考试",
      "sourceName": "高三上学期第二次月考",
      "questionTitle": "导数综合应用题",
      "knowledgePoint": "导数与函数单调性",
      "wrongTime": "2026-03-18",
      "masteryStatus": "需复盘",
      "suggestion": "建议先回看极值判断，再做同类压轴题训练。"
    }
  ],
  "total": 3
}
```

---

### 7.5.1 错题详情（页面内动作）

- 对应前端函数：`fetchErrorQuestionDetail(errorId)`
- 请求：
  - `GET /student/error-book/{errorId}`

---

### 7.5.2 错题再练

- 对应前端函数：`retryErrorQuestion(errorId)`
- 请求：
  - `POST /student/error-book/{errorId}/retry`

- 响应示例：

```jsonc
{
  "success": true,
  "message": "已进入再练流程，请继续完成针对训练。"
}
```

---

### 7.5.3 再练训练详情

- 对应前端函数：`fetchRetryTrainingDetail(errorId)`
- 请求：
  - `GET /student/error-book/{errorId}/retry-training`

> 当前前端已实际依赖返回 `questionId`，用于从再练页跳回 `/reports/{reportId}/analysis` 时高亮定位对应题目。

---

### 7.5.4 再练训练提交

- 对应前端函数：`submitRetryTraining(errorId, payload)`
- 请求：
  - `POST /student/error-book/{errorId}/retry-training/submit`

> 当前前端已实际使用以下字段：

```jsonc
{
  "summary": "已完成针对训练",
  "masteryLevel": "中",
  "mistakeTags": ["审题不清", "步骤不完整"],
  "answer": "重新作答内容或解题思路",
  "note": "训练记录与下一步计划"
}
```

---

### 7.6 学习任务筛选

- 对应前端函数：`fetchTaskFilters()`
- 请求：
  - `GET /student/tasks/filters`

- 响应示例：

```jsonc
{
  "categories": ["全部", "作业", "练习", "试卷"],
  "statuses": ["全部", "待完成", "已提交", "已完成"]
}
```

---

### 7.7 学习任务列表

- 对应前端函数：`fetchTaskList(filters)`
- 请求：
  - `GET /student/tasks`
  - Query：

```ts
interface StudentTaskQuery {
  category?: string
  status?: string
}
```

- 响应示例：

```jsonc
{
  "list": [
    {
      "id": 1,
      "title": "三角函数课后作业",
      "category": "作业",
      "subject": "数学",
      "publishTime": "2026-03-19 16:00",
      "status": "待完成",
      "summary": "聚焦诱导公式与图像变换，建议先完成基础题再做提升题。"
    }
  ],
  "total": 3
}
```

---

### 7.7.1 学习任务详情

- 对应前端函数：`fetchTaskDetail(taskId)`
- 请求：
  - `GET /student/tasks/{taskId}`

---

### 7.7.2 学习任务继续处理

- 对应前端函数：`continueTask(taskId)`
- 请求：
  - `POST /student/tasks/{taskId}/continue`

- 响应示例：

```jsonc
{
  "success": true,
  "message": "已进入“高三物理周测卷”的处理流程。"
}
```

---

### 7.7.3 学习任务执行详情

- 对应前端函数：`fetchTaskExecutionDetail(taskId)`
- 请求：
  - `GET /student/tasks/{taskId}/execution`

> 当前已用于 `TaskExecution.vue` 页面，并已在 mock/service 层落地。

---

### 7.7.4 学习任务执行提交

- 对应前端函数：`submitTaskExecution(taskId, payload)`
- 请求：
  - `POST /student/tasks/{taskId}/execution/submit`

---

### 7.8 首页聚合摘要

- 对应前端函数：`fetchHomeSummary()`
- 请求：
  - `GET /student/home/summary`

- 响应示例：

```jsonc
{
  "latestReport": {
    "id": 1,
    "examName": "高三上学期第二次月考",
    "score": 122,
    "scoreRate": "班级前 15%",
    "status": "已出报告",
    "summary": "函数与数列表现稳定，导数综合题仍有提升空间。"
  },
  "taskSummary": {
    "total": 2,
    "items": [
      {
        "id": 1,
        "title": "三角函数课后作业",
        "category": "作业",
        "subject": "数学",
        "status": "待完成"
      }
    ]
  },
  "errorBookSummary": {
    "pendingCount": 2,
    "weakSubject": "数学",
    "latestQuestion": {
      "id": 1,
      "questionTitle": "导数综合应用题",
      "suggestion": "建议先回看极值判断，再做同类压轴题训练。"
    }
  }
}
```

> 使用处：`student-end/src/views/HomePage.vue`

---

## 8. 后续扩展建议

- 将文档中的接口路径与真实后端路径对齐后：
  - `teacher-end/src/services/api.js` 中的 `fetchXxx` 函数应改为实际 HTTP 请求（axios/fetch），并统一包装 `{ code, message, data }`。
- 对于复杂详情（例如考试多维度报告），建议为 `GET /exams/{id}/report` 单独设计结构，而不是在列表中内嵌 detail。
- 后续学生端 / admin 端接口设计时，应尽量复用本契约中的资源定义，避免多端各自发明一套完全不同的接口。
