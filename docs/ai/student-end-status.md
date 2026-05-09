# student-end 当前状态说明（供后续 Agent 接手）

本文档用于说明 `student-end/` 当前已经完成了什么、尚未完成什么，以及后续继续开发时应遵守的约束。

---

## 1. 当前完成范围

当前完成的是：

- 学生端前端信息架构重构
- 学生端路由与导航骨架
- 学生端统一组件风格的初步建立
- 学生端 `services/api.js + services/mock/` 数据访问模式
- 学生端首页 / 报告 / 试题解析 / 错题本 / 再练训练 / 学习任务 / 任务执行 / 个人中心的第一版 mock 驱动实现

当前**没有完成**：

- 学习闭环域尚未完全细化成实体级正式业务表（当前仍有部分资源以 JSON 结构落在 `student_resources`）
- 学生端完整生产级持久化链路仍需继续细化到更细粒度领域模型
- 自动化测试体系仍未覆盖 integration / E2E 的完整范围

也就是说，当前 `student-end` 是：

> **前端主框架与关键学习闭环已打通；学生端已切换到真实 HTTP service，并接入独立学生后端入口。后端底层已接入统一 PostgreSQL + Prisma，但当前很多学习闭环资源仍通过 `student_resources` 资源表承载，而不是完全拆成实体级业务表。**

补充说明：

- 当前仓库已存在 `server/student-server.js` 与 `/api/student/**` 路由
- 后端学生域服务主要位于 `server/routes/student.js` 与 `server/services/studentAppService.js`
- 当前运行时已通过 Prisma 持久化到 PostgreSQL，资源承载表见 `server/prisma/schema.prisma` 中的 `StudentResource`、`FeedbackRecord`、`StudentProfile` 等模型
- `server/data/student.js` 不再是运行时主数据源，主要保留为历史 seed / fixture 来源
- 统一数据库建设方案见 `docs/ai/unified-backend-database-plan.md`

---

## 2. 当前 student-end 的信息架构

当前 student-end 已经从原始的通用骨架重构为以下一级模块：

- 首页
- 成绩报告
- 错题本
- 学习任务
- 个人中心

对应路由（见 `student-end/src/router/index.js`）：

- `/` → `HomePage.vue`
- `/reports` → `ReportCenter.vue`
- `/reports/:id` → `ReportDetail.vue`
- `/reports/:id/analysis` → `QuestionAnalysis.vue`
- `/error-book` → `ErrorBook.vue`
- `/error-book/:id/retry` → `RetryTraining.vue`
- `/tasks` → `TaskCenter.vue`
- `/tasks/:id/execute` → `TaskExecution.vue`
- `/profile` → `PersonalCenter.vue`

页面标题通过 `router.beforeEach` 统一设置：

```js
document.title = `${to.meta.title || '学生端'} - 智慧教学平台`
```

---

## 3. 已完成页面

### 3.1 HomePage.vue

当前状态：**已完成第一版真实 HTTP 驱动聚合页**

已实现内容：

- 最近一次结果卡片
- 学习任务摘要卡片
- 错题复盘摘要卡片
- 通过 `fetchHomeSummary()` 获取聚合数据

说明：

- 首页前端已通过 `services/api.js` 请求学生后端聚合接口；后端再基于报告、任务、错题三组资源进行汇总。

---

### 3.2 ReportCenter.vue

当前状态：**已完成第一版报告列表页**

已实现内容：

- 学年 / 学科轻量筛选
- 报告卡片列表
- `StatusBadge` 展示报告状态
- “查看报告”按钮可进入 `/reports/:id`
- 数据来源：`fetchReportFilters()`、`fetchReportList()`

---

### 3.3 ReportDetail.vue

当前状态：**已完成第一版报告详情页与联动入口**

已实现内容：

- 成绩总览
- 原始分详情
- 分析亮点
- 薄弱点
- 后续动作区域
- 数据来源：`fetchReportDetail(id)`
- “试题解析”按钮已可进入 `QuestionAnalysis.vue`
- “本次考试错题”按钮已可带 `subject` 与 `reportId` query 跳转到 `ErrorBook.vue`

当前已验证：

- “本次考试错题”已可带 `reportId` 精确过滤到本次报告上下文

---

### 3.4 ErrorBook.vue

当前状态：**已完成第一版错题本页**

已实现内容：

- 学科 / 来源轻量筛选
- 错题卡片列表
- 知识点、来源、复盘建议、状态徽章展示
- 数据来源：`fetchErrorBookFilters()`、`fetchErrorQuestionList()`
- 支持从报告详情带 `subject` query 进入并自动初始化筛选
- 支持从报告详情带 `reportId` query 进入并按本次报告精确过滤
- 页面顶部展示“当前来自哪次报告”的上下文提示

当前已验证：

- “查看解析”按钮已可跳转到对应报告的 `QuestionAnalysis.vue`
- “再练一次”按钮已可进入独立的 `RetryTraining.vue` 页面
- 已修复“错题记录 id 与题目 id 混用”问题；当前从错题本跳试题解析时会传递真实 `questionId`

---

### 3.5 TaskCenter.vue

当前状态：**已完成第一版学习任务页**

已实现内容：

- 类型 / 状态轻量筛选
- 任务卡片列表
- 状态徽章展示
- 数据来源：`fetchTaskFilters()`、`fetchTaskList()`

当前已验证：

- “查看详情”已可打开任务详情弹层
- “继续处理”已可进入独立的 `TaskExecution.vue` 页面

---

### 3.6 PersonalCenter.vue

当前状态：**已接入真实 HTTP 接口的第一版个人中心页**

说明：

- 已展示学生基础资料、学习偏好、帮助与反馈入口。
- 已接入真实 HTTP 接口，资料修改与反馈提交已可走后端。
- 更细的资料编辑能力，以及 profile / task / retry 等更细实体化设计，仍待后续阶段补齐。

---

## 4. 当前组件层状态

目前 student-end 已有并在使用的基础组件：

- `AppNavBar.vue`
- `DataCard.vue`
- `StatusBadge.vue`

这些组件的设计目标是：

> 尽量与教师端的组件抽象方式保持一致。

### 组件约束

- `DataCard.vue`：负责统一卡片容器、header/footer 插槽、hover 行为
- `StatusBadge.vue`：负责状态文字 → badge 样式映射

当前 `StatusBadge` 已支持：

- `已出报告`
- `待发布`
- `需复盘`
- `已完成`
- `待练习`
- `待完成`
- `已提交`

---

## 5. 当前 service 层状态

核心文件：

- `student-end/src/services/api.js`

当前已提供的函数：

```js
fetchReportFilters()
fetchReportList(filters)
fetchReportDetail(id)
fetchQuestionAnalysis(reportId)
fetchOriginalQuestion(reportId, questionId)
addQuestionToReview(reportId, questionId)
fetchErrorBookFilters()
fetchErrorQuestionList(filters)
fetchErrorQuestionDetail(errorId)
retryErrorQuestion(errorId)
fetchRetryTrainingDetail(errorId)
submitRetryTraining(errorId, payload)
fetchTaskFilters()
fetchTaskList(filters)
fetchTaskDetail(taskId)
continueTask(taskId)
fetchTaskExecutionDetail(taskId)
submitTaskExecution(taskId, payload)
fetchHomeSummary()
fetchStudentProfile()
fetchHelpArticles()
submitFeedback(payload)
updateProfile(data)
```

说明：

- 所有 student-end 页面都应通过 `services/api.js` 获取数据
- 不要在页面里直接 import mock 数据
- mock 文件只应放在 `student-end/src/services/mock/`

---

## 6. 当前 mock / fixture 文件

已存在：

- `student-end/src/services/mock/reportMock.js`
- `student-end/src/services/mock/errorBookMock.js`
- `student-end/src/services/mock/taskMock.js`
- `student-end/src/services/mock/userMock.js`

这些 mock / fixture 当前服务于：

- 报告列表 / 详情
- 试题解析
- 错题本列表
- 再练训练
- 学习任务列表
- 任务执行
- 个人资料 / 帮助 / 反馈
- 首页聚合摘要

补充说明：

- 学生端前端页面已不应直接依赖这些 mock 文件
- 这些文件目前更多承担测试夹具、seed 来源和 UI 本地验证素材的角色
- 真实页面应继续坚持 `view -> services/api.js -> HTTP -> student backend` 的路径

---

## 7. 当前明确未完成的能力

以下能力仍未实现，后续 Agent 若继续开发，可优先从这里往下做：

### 7.1 报告详情 → 错题本联动深化

当前已完成：

- `ReportDetail.vue` 可跳转到 `/error-book`
- 已带 `subject` 与 `reportId` query 初始化错题本上下文
- 已按 `reportId` 精确过滤本次考试错题
- 已在错题本页面展示“当前来自哪次报告”的提示
- 已提供“返回报告详情”快捷入口
- 当当前报告无错题时，会显示更明确的上下文空状态

仍待补充：

- 当 query 失效且无对应报告时，给出更细的异常上下文提示

---

### 7.2 试题解析页深化

当前已完成：

- 已新增 `QuestionAnalysis.vue`
- 已建立 `/reports/:id/analysis` 路由
- `ReportDetail.vue` 中的“试题解析”按钮已可进入解析页
- “查看原题”已可打开原题详情弹层
- “加入复盘”已具备前端状态反馈，并通过 service 层更新题目状态
- “加入复盘”已同步写入 / 更新错题本数据源
- 试题解析页已提供“查看复盘结果”入口，可带 `reportId + subject` 跳转到错题本
- 支持从错题本带 `questionId` 进入试题解析，并高亮对应题目

仍待补充：

- 更细的题目级详情结构

---

### 7.3 PersonalCenter 真实化

当前已完成：

- 已通过 `fetchStudentProfile()` 接入真实 HTTP 数据
- 已展示学生基础信息、学籍信息、联系信息、通知偏好、帮助与支持入口
- “查看帮助”已可打开帮助弹层并展示常见问题
- “反馈问题”已可打开反馈弹层并提交 mock 反馈

仍待补充：

- 更细的资料编辑或设置能力

---

### 7.4 错题本与学习任务动作深化

当前已完成：

- `ErrorBook.vue` 中“查看解析”已可跳转到对应报告的 `QuestionAnalysis.vue`
- `ErrorBook.vue` 中“再练一次”已可进入独立的 `RetryTraining.vue` 页面
- 已修复错题本 / 再练页跳回试题解析时 `errorId` 与 `questionId` 混用的问题
- `TaskCenter.vue` 中“查看详情”已可打开任务详情弹层
- `TaskCenter.vue` 中“继续处理”已可进入独立的 `TaskExecution.vue` 页面

仍待补充：

- TaskExecution 已补齐更完整的任务作答区（作答/处理结果、信心等级、当前卡点、执行记录）、提交错误提示、加载失败态、上一次执行记录与执行历史
- 后续仍可继续补更细的结果评估统计与更强的任务类型差异化表单

---

### 7.5 再练训练页

当前已完成：

- 已新增 `RetryTraining.vue`
- 已建立 `/error-book/:id/retry` 路由
- 页面可展示题目上下文、训练焦点、建议步骤和完成后提示
- 支持从训练页返回错题本，或跳转回对应试题解析
- 已具备最小训练作答区，可提交本轮训练结果
- 已补充题干展示、自评掌握度与易错点勾选

仍待补充：

- 更细的结果评估与统计回写

---

### 7.6 学习任务执行页

当前已完成：

- 已新增 `TaskExecution.vue`
- 已建立 `/tasks/:id/execute` 路由
- 页面可展示任务上下文、执行目标、教师提示与执行步骤
- 支持从执行页返回任务列表
- 已具备最小执行记录区，可提交本次任务执行结果
- 已补齐加载态、加载失败态、提交失败提示
- 已支持当前作答 / 处理结果、执行信心等级、当前卡点、执行记录四类表单字段
- 已展示上一次执行记录与执行历史
- 当选择“仍需继续处理”时，会按真实后端校验要求强制填写 `blocker`

仍待补充：

- 更完整的任务作答区
- 更细的结果评估与状态回写

---

### 7.7 真实后端与真实接口

目前 `student-end` 已切到真实 HTTP service，开发态通过 Vite 代理连接学生后端：

- 开发端口：前端 `5052` / 后端 `5053`
- 在 `student-end/` 下执行 `npm run dev` 会同时启动前端与学生后端
- 已接入登录鉴权，请求入口为 `/api/auth/login`
- 已接入 token 注入 / 自动重试逻辑
- `server/student-server.js` 对外提供学生端独立后端入口，并挂载 `/api/student/**`
- 后端学生域服务已落到 `server/services/studentAppService.js`
- 持久化层已接入 PostgreSQL + Prisma

后续如果开始接后端，优先保持：

> 页面不改结构，只替换 `services/api.js` 内部实现。

---

## 8. 对后续 Agent 的开发约束

后续继续开发 student-end 时，请遵守：

### 8.1 保持与教师端一致的代码风格

包括：

- 目录组织方式
- 页面组织方式
- 组件抽象方式
- service 层命名方式（`fetchXxx`）
- 样式变量与基础类使用方式

### 8.2 页面不要直接碰 mock

必须走：

```txt
view -> services/api.js -> HTTP API
```

只有在本地测试、夹具生成、或 seed 维护场景下，才应接触 `services/mock/*.js`。

### 8.3 学生端不要继承教师端过重的工作台交互

避免直接照搬：

- 大筛选条
- 多层抽屉
- 复杂 drill-down 分析工作台

学生端保持：

- 轻量筛选
- 卡片式列表
- 个人学习闭环导向

### 8.4 新页面优先复用现有模式

优先参考：

- `ReportCenter.vue`
- `ReportDetail.vue`
- `ErrorBook.vue`
- `TaskCenter.vue`

它们是当前 student-end 的样板页。

---

## 9. 当前验证状态

最近一次已验证：

- 在 `student-end/` 下执行 `npm run build`
- **构建通过**
- 在 `student-end/` 下执行 `npm run test:run`
  - `src/test/home-flow.test.js` 覆盖首页聚合链路
  - `src/test/report-flow.test.js` 覆盖报告链路
  - `src/test/error-book-flow.test.js` 覆盖“错题本 → 再练 → 试题解析”链路
  - `src/test/task-flow.test.js` 覆盖“学习任务 → 任务执行”主链路与“仍需继续处理必须填写卡点”的异常态
  - `src/test/personal-center-flow.test.js` 覆盖个人中心链路
- 学生端具备 `vitest` 基线，可通过 `npm run test:run` 执行当前回归

因此可确认：

- 当前路由结构有效
- 当前页面代码能成功打包
- 当前主要页面链路已有最小回归测试覆盖
- 当前“错题本 → 试题解析”和“再练训练 → 试题解析”的题目定位链路已修复
- 前后端契约在 `questionId` 语义上保持一致
- 当前 student-end 已具备最小自动化回归测试基线，可直接用 `npm run test:run` 执行
- 最新一次验证结果为：`5` 个测试文件、`6` 个测试全部通过

---

## 10. 推荐下一步

若后续 Agent 要继续推进 student-end，推荐优先顺序：

1. RetryTraining 的训练作答区与结果回写
2. TaskExecution 的作答区或结果回写
3. 扩展学生端真实 HTTP 链路的自动化测试覆盖，并继续完善异常态
4. 扩展自动化测试到 service 层与更多边界场景（如空状态、无 questionId、筛选分支）
5. 试题解析页更细的题目级详情结构

当前最推荐的下一步是：

> **继续围绕已接入的真实 HTTP service 扩展回归测试，并补齐更多错误态 / 鉴权态覆盖。**
