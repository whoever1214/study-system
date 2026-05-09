# 智慧教学平台主实施计划

> **For Hermes:** Use subagent-driven-development skill to implement this plan task-by-task.

**Goal:** 在现有三端骨架、统一 PostgreSQL/Prisma 后端和已完成的教师端真实化基础上，收口剩余高优先级前端真实链路、异常态覆盖、统计真实化与文档一致性，形成可持续迭代的主线计划。

**Architecture:** 保持现有“三端前端 + 三个开发态后端入口 + 一套统一 PostgreSQL/Prisma + Redis”结构不变，继续坚持 `view -> services/api.js -> HTTP -> routes -> services -> repositories/prisma` 的分层路径。优先做最小闭环交付：代码修改 → Vitest → build → Chrome 验证 → docs/ai 回写。

**Tech Stack:** Vue 3 + Vite + Vitest + @vue/test-utils，Express，Prisma，PostgreSQL，Redis，Chrome/CDP 浏览器验证。

---

## 0. 当前基线（制定本计划时）

### 已完成基线
- 教师端核心真实链路已打通：`/monitor`、`/report`、`/exam-report-detail`、`/homework-publish`、`/grading`、`/homework-report`
- 教师端当前测试：`6 files / 10 tests passed`
- 教师端 `npm run build` 通过
- `/monitor` 已验证：
  - 月度抽屉“表格 ↔ 图表 ↔ 关闭后重开恢复表格”成立
  - “练习查看明细 / 校本卷查看明细”可进入真实详情
- 学生端已有第一轮真实 HTTP 主链路与测试基线，但仍保留多项“深化项”
- Admin 端已接入真实后端，具备最小测试基线，但仍缺更广异常态与组件覆盖
- 统一 PostgreSQL、Prisma migration、seed、Redis 基础接入均已落地

### 当前主要剩余问题
1. 教师端部分统计块仍使用示例值而非真实计算值
2. 学生端多页面虽已打通，但异常态、空态、结果统计仍不充分
3. Admin 端缺更多组件级/异常态覆盖
4. 文档虽然已较新，但仍需要一份总控级执行计划作为后续主线

---

## 1. 总体执行原则

### Task 1: 固化统一工作流

**Objective:** 把后续所有功能迭代统一到同一套闭环节奏，避免只改代码不验证。

**Files:**
- Reference: `docs/ai/project-work-plan.md`
- Reference: `docs/ai/teacher-end-status.md`
- Reference: `docs/ai/student-end-status.md`
- Reference: `docs/ai/unified-backend-database-plan.md`

**Step 1: 每次选一个最小缺口**
- 只处理一个页面/链路/契约问题，不并发堆积多个未知点。

**Step 2: 实施前先确认真实契约**
- 优先读：`src/services/api.js`、对应 `server/routes/*.js`、`server/services/*.js`
- 禁止前端继续假设 mock 结构等于真实响应结构。

**Step 3: 每个缺口必须完成最小闭环**
- Run: `npm run test:run`
- Run: `npm run build`
- Chrome 路由/交互验证
- 回写 `docs/ai`

**Step 4: 进度汇报规则**
- 每完成一个 inspection / edit / test / build / browser / docs 步骤，立即汇报一次。

---

## 2. 教师端下一阶段计划

### Task 2.1: 真实化 TeachingMonitor 统计块

**Objective:** 把 `TeachingMonitor.vue` 中仍为示例值的统计内容提升为真实或可解释的后端计算值。

**Files:**
- Modify: `teacher-end/src/views/TeachingMonitor.vue`
- Modify: `teacher-end/src/services/api.js`
- Modify: `server/services/teacherAppService.js`
- Test: `teacher-end/src/test/teaching-monitor.test.js`
- Docs: `docs/ai/teacher-end-status.md`

**实施要点：**
- 审核这些字段是否仍为示例值：
  - `classStats`
  - `weakPoints`
  - `questions[].accuracy`
- 若后端已有合理数据来源，则直接改真实计算
- 若后端暂无完整建模，则先显式记录为“近似统计 / seed 统计”，不要在前端硬编码

**验证：**
- `cd teacher-end && npm run test:run -- src/test/teaching-monitor.test.js`
- `cd teacher-end && npm run build`
- Chrome 验证 `/monitor`

---

### Task 2.2: 教师端详情接口失败态补可视化提示

**Objective:** 让练习详情、校本卷详情、考试报告详情在接口失败时显示明确错误提示，而不是静默空白或回退不透明状态。

**Files:**
- Modify: `teacher-end/src/views/TeachingMonitor.vue`
- Modify: `teacher-end/src/views/ExamReportDetail.vue`
- Test: `teacher-end/src/test/teaching-monitor.test.js`
- Test: `teacher-end/src/test/test-report-detail.test.js`
- Docs: `docs/ai/teacher-end-status.md`

**实施要点：**
- 为详情拉数增加错误消息状态
- 失败时给出可见提示文本
- 保持关闭/返回主列表能力可用

**验证：**
- 先写失败态测试，再实现最小 UI
- 再跑 build 与 Chrome

---

### Task 2.3: 教师端逐页 Chrome 回归补齐

**Objective:** 补完尚未逐页复核的教师端页面，防止隐藏运行时错误残留。

**Files:**
- Routes: `teacher-end/src/router/index.js`
- Views: `teacher-end/src/views/*.vue`
- Docs: `docs/ai/teacher-end-status.md`

**优先顺序：**
1. `PrecisionTeaching.vue`
2. `PersonalCenter.vue`
3. 其他已注册但未实测页面

**验证模板：**
- 路由可进入
- 页面首屏无白屏
- 控制台无业务错误
- 至少完成一个关键交互验证

---

## 3. 学生端下一阶段计划

### Task 3.1: ReportDetail → ErrorBook 异常上下文收口

**Objective:** 当 `reportId` 失效或 query 与真实数据不匹配时，给出明确上下文错误提示。

**Files:**
- Modify: `student-end/src/views/ReportDetail.vue`
- Modify: `student-end/src/views/ErrorBook.vue`
- Test: `student-end/src/test/*`（按现有命名补充）
- Docs: `docs/ai/student-end-status.md`

**目标结果：**
- 不是简单“暂无数据”，而是能区分：
  - 报告不存在
  - 报告无错题
  - query 无效

---

### Task 3.2: QuestionAnalysis / RetryTraining / TaskExecution 深化

**Objective:** 完成学生端当前文档中剩余的“结果评估 / 统计 / 更细题目结构”深化项。

**Files:**
- Modify: `student-end/src/views/QuestionAnalysis.vue`
- Modify: `student-end/src/views/RetryTraining.vue`
- Modify: `student-end/src/views/TaskExecution.vue`
- Modify: `student-end/src/services/api.js`
- Test: `student-end/src/test/*.test.js`
- Docs: `docs/ai/student-end-status.md`

**优先顺序：**
1. `TaskExecution.vue`：状态回写与结果评估
2. `RetryTraining.vue`：结果统计回写
3. `QuestionAnalysis.vue`：更细题目级详情

**验证：**
- `cd student-end && npm run test:run`
- `cd student-end && npm run build`
- Chrome 验证对应路由

---

### Task 3.3: PersonalCenter 继续真实化

**Objective:** 把“反馈问题”从 mock 提交推进到真实后端链路，或至少明确后端契约与落地路径。

**Files:**
- Modify: `student-end/src/views/PersonalCenter.vue`
- Modify: `student-end/src/services/api.js`
- Modify: `server/routes/student.js`
- Modify: `server/services/*`（若后端缺接口）
- Docs: `docs/ai/student-end-status.md`

---

## 4. Admin 端下一阶段计划

### Task 4.1: 补 AI 监控组件测试

**Objective:** 为 `AI 监控` 页面补上组件级测试，覆盖基础展示与异常态。

**Files:**
- Modify/Test: `admin/src/test/*`
- Reference: `admin/src/views/*AI*`
- Docs: `docs/ai/project-work-plan.md`

**最低覆盖：**
- 概览数据成功渲染
- 配置加载失败时可见错误提示
- 页面不因局部接口失败而整体崩溃

---

### Task 4.2: Admin 更多 API 错误态回归

**Objective:** 扩展 Admin 端真实接口错误态覆盖，降低后续管理端改动风险。

**Files:**
- Modify/Test: `admin/src/test/*.test.js`
- Docs: `docs/ai/project-work-plan.md`

**优先对象：**
1. AI Log
2. AI Chat
3. Monitor
4. 权限受控路由

---

## 5. 后端与数据层下一阶段计划

### Task 5.1: 把示例统计逐步迁移到真实计算

**Objective:** 收敛当前服务层里仍存在的随机值/固定示例值，使前端展示更可信。

**Files:**
- Modify: `server/services/teacherAppService.js`
- Modify: `server/services/student*.js`
- Modify: `server/prisma/seed.js`
- Docs: `docs/ai/unified-backend-database-plan.md`

**重点排查：**
- `Math.random()`
- 固定 `avgScore` / `passRate` / `excellentRate`
- 依赖 seed 但未解释来源的统计块

**策略：**
- 优先改教师端当前可见页面
- 再改学生端与 admin 概览页

---

### Task 5.2: seed 与 fixture 去歧义

**Objective:** 明确哪些数据仍仅供 seed/测试使用，哪些已经是运行时契约依赖，避免前端再误用旧 mock 结构。

**Files:**
- Modify: `server/fixtures/teacherSeedFixtures.js`
- Modify: `server/prisma/seed.js`
- Docs: `docs/ai/unified-backend-database-plan.md`
- Docs: `docs/ai/api-contracts.md`

---

## 6. 文档与计划治理

### Task 6.1: 统一 docs/ai 术语与状态口径

**Objective:** 避免文档里继续保留已过期的“未完成项”或旧测试数量。

**Files:**
- Modify: `docs/ai/project-work-plan.md`
- Modify: `docs/ai/teacher-end-status.md`
- Modify: `docs/ai/student-end-status.md`
- Modify: `docs/ai/api-contracts.md`

**检查清单：**
- 测试数字是否最新
- 页面是否仍写着 mock，但实际已接真实 API
- 未完成项是否仍是真缺口，而不是历史遗留描述

---

### Task 6.2: 后续执行节奏

**Objective:** 以后所有推进都以此主计划为总索引，按“单页面/单链路闭环”推进。

**执行顺序建议：**
1. 教师端统计真实化
2. 学生端异常态与结果评估深化
3. Admin 端 AI 监控与错误态测试
4. 后端随机/示例统计收敛
5. 文档总清理

---

## 7. 验收标准

完成本计划下一轮主阶段时，应满足：

- 教师端：高频页面真实链路稳定，测试和 Chrome 验证继续保持绿色
- 学生端：关键学习闭环页面具备更完整异常态与结果回写
- Admin 端：AI 关键页面覆盖更完整组件/错误态测试
- 后端：减少示例值与随机值，提升统计可信度
- 文档：`docs/ai` 状态与代码、测试、浏览器验证保持一致

---

## 8. 本文件用途说明

本文件是当前仓库的**主实施计划总索引**，用于：
- 统一三端后续推进顺序
- 避免重复回头做已完成页面
- 给后续 Agent 明确“下一步先做什么”
- 把“页面修 bug”提升为“按计划持续收口”
