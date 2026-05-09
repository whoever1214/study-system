# teacher-end 当前状态说明（供后续 Agent 接手）

本文档用于说明 `teacher-end/` 当前已经完成了什么、尚未完成什么，以及后续继续开发时应遵守的约束。

---

## 1. 当前完成范围

当前教师端已完成：

- 教师端首页真实 HTTP 聚合展示
- 教学监管页真实 HTTP 数据接入
- 测试报告 / 精准教学 / 考试阅卷 / 作业报告 / 作业发布 / 个人中心等页面骨架与页面实现
- 自动登录开发态链路（`teacher001 / 123456`）
- 教师端最小 Vitest 测试基线
- 教师端 `HomeworkPublish.vue` 已改为真实 HTTP 数据接入（不再直接依赖页面内 mock 常量）
- 教师端 `ExamGrading.vue` 已改为真实 HTTP 数据接入，并已追平后端字段契约（`submitCount / totalCount`）
- 教师端 `HomeworkReport.vue` 已改为真实 HTTP 数据接入，并已补齐 `generatedOnly` 后端过滤契约
- 教师端 `ExamReportDetail.vue` 已接入真实 `/exams/:id/report`，题目列表、正答率、答案与解析均已走真实接口返回

当前 `teacher-end` 的运行约束：

- 前端开发端口：`5054`
- 后端开发端口：`5055`
- 前端所有数据必须通过 `teacher-end/src/services/api.js` 获取
- 不要在页面中直接 import mock 数据驱动真实页面

---

## 2. 最近已完成事项（2026-05-03）

### 2.1 TeachingMonitor.vue 白屏修复与详情链路真实化

已完成：

- 修复 `teacher-end/src/views/TeachingMonitor.vue` 缺失 `<script setup>` / `</script>` 的 SFC 结构问题
- 修复“练习月度情况”抽屉中 `practiceMonthly.data` 的首屏空值访问问题
- 新增 `practiceMonthlyItems` 计算属性作为安全渲染数据源
- 修复“练习月度情况”抽屉的视图状态残留：`openPracticeMonthly()` 打开时会重置 `monthlyView = 'table'`
- 修复 `teacher-end/src/services/api.js` 自动登录路径错误：教师端开发态登录口已从错误的 `/api/api/auth/login` 改回 `/api/auth/login`
- 修复教学监管页“练习/校本卷查看明细”真实链路：不再假设列表项内嵌 `detail`，改为点击条目时分别调用 `fetchPracticeDetail(id)` / `fetchSchoolPaperDetail(id)` 命中真实后端详情接口
- 为两类详情抽屉补上加载态兜底，避免详情接口返回前出现空白区域

验证结果：

- `npm run build` 通过
- Chrome 已验证 `http://localhost:5054/monitor` 恢复真实数据渲染，班级活跃指数当前可展示 `高三(1)班 / 高三(2)班`
- Chrome 已验证月度抽屉支持“表格 → 图表 → 关闭 → 再打开恢复表格”的交互链路
- Chrome 已验证“练习查看明细”抽屉可打开列表、点击条目进入真实详情、展示“班级总体情况 / 薄弱知识点 / 各题正答率”
- Chrome 已验证“校本卷查看明细”抽屉可打开列表、点击条目进入真实详情、展示“班级总体情况 / 薄弱知识点 / 各题正答率”
- Chrome 已验证真实月度数据当前展示 `2月 / 3月`，学期统计为 `8 / 85% / 85.5`
- 浏览器控制台当前无业务报错（仅保留 Vite HMR 连接日志）

### 2.2 教师端最小测试基线

已完成：

- `teacher-end/package.json` 新增 `test` / `test:run` 脚本
- `teacher-end/vite.config.js` 新增 `test` 配置（`jsdom` + `setupFiles`）
- 新增 `teacher-end/src/test/setup.js`
- 新增 `teacher-end/src/test/teaching-monitor.test.js`
- `teacher-end/src/test/teaching-monitor.test.js` 已补强为 4 条回归，覆盖：
  - 月度数据未返回时页面仍可安全挂载
  - 月度抽屉关闭后再打开恢复默认表格视图
  - 练习明细抽屉“列表 → 详情 → 关闭后重开恢复列表”
  - 校本卷明细抽屉“列表 → 详情 → 关闭后重开恢复列表”
- 新增 `teacher-end/src/test/teacher-api-auth.test.js`，覆盖“自动登录必须命中 `/api/auth/login`，随后再请求受保护接口”
- 新增 `teacher-end/src/test/test-report-detail.test.js`
- 新增 `teacher-end/src/test/homework-publish.test.js`
- 新增 `teacher-end/src/test/exam-grading.test.js`
- `teacher-end/src/services/api.js` 新增 `__teacherApiTestUtils.clearTeacherToken()` 供测试清理本地 token

验证结果：

- `npm run test:run` 通过（当前 `10/10`）

### 2.3 测试报告 → 报告详情链路验证

已完成：

- 代码审计确认 `teacher-end/src/views/TestReport.vue` 中“查看报告”按钮会执行 `router.push({ path: '/exam-report-detail', query: { testId, subject, class } })`
- 浏览器验证确认 `/report` 点击后可进入 `/exam-report-detail`，并带上正确 query 参数
- 浏览器验证确认 `ExamReportDetail.vue` 首屏可正常渲染，标题更新为“考试报告详情”
- 浏览器验证确认切换到“单题分析”标签后可展示“第1题 / 题目详情”
- 新增 `teacher-end/src/test/test-report-detail.test.js`，覆盖：
  - 测试列表加载后点击“查看报告”时推送正确路由参数
  - 详情页根据 `route.query.testId` 解析并渲染考试信息

结论：

- 该链路当前源码与运行时均正常
- 之前观察到的“未跳转”是自动化工具读取时机偏早导致的假象，不是业务 bug

### 2.4 HomeworkPublish.vue 真实 API 改造

已完成：

- 将 `teacher-end/src/views/HomeworkPublish.vue` 从直接 import `homeworkPublishData/homeworkFilterOptions` 改为通过 `fetchHomeworkPublishList()`、`fetchHomeworkFilters()` 加载真实数据
- 页面新增 `isLoading` / `errorMessage` / `selectedFilters` 状态管理
- 学科 / 作业类型筛选改为请求真实后端列表后渲染
- 状态 tab（全部 / 待发布 / 草稿箱）改为基于已加载列表进行本地二次过滤与计数
- 新增 `teacher-end/src/test/homework-publish.test.js`，覆盖“真实列表加载 + 状态 tab 过滤”回归

验证结果：

- `npm run test:run` 通过（当前 `6/6`）
- `npm run build` 通过
- Chrome 已验证 `http://localhost:5054/homework-publish` 正常渲染真实后端数据
- Chrome 已验证切换“待发布”tab 后仅展示对应 1 条作业卡片

结论：

- `HomeworkPublish.vue` 已从 mock 页面提升为真实 HTTP 页面
- 当前教师端仍需继续清理其他尚未完全真实化或缺少测试覆盖的页面

### 2.5 ExamGrading.vue 真实 API 改造

已完成：

- 将 `teacher-end/src/views/ExamGrading.vue` 从直接 import `examGradingData` 改为通过 `fetchExamGrading(type)` 拉取真实后端数据
- 页面字段已追平后端契约：将 mock 时代的 `gradedPapers / totalPapers` 改为真实接口返回的 `submitCount / totalCount`
- 新增 `pendingExams / completedExams / isLoading / errorMessage` 状态管理
- 改为按 tab 懒加载：默认加载 `pending`，切到“已结束”时再请求 `completed`
- 新增 `teacher-end/src/test/exam-grading.test.js`，覆盖“默认加载待阅卷 + 切换 tab 后加载已结束列表”回归

验证结果：

- `npm run test:run` 通过（当前 `6/6`）
- `npm run build` 通过
- Chrome 已验证 `http://localhost:5054/grading` 首屏展示真实后端数据（待阅卷 1，页面显示 `45/50`）
- Chrome 已验证切换“已结束”tab 后会加载 completed 列表，当前显示 5 条已结束考试

结论：

- `ExamGrading.vue` 已从 mock 页面提升为真实 HTTP 页面
- 本轮浏览器中出现过一次 HMR 过程临时异常；整页重载后页面恢复稳定，最终代码与打包结果正常

### 2.6 HomeworkReport.vue 真实 API 改造与 generatedOnly 契约修复

已完成：

- 将 `teacher-end/src/views/HomeworkReport.vue` 从直接依赖 mock 数据改为通过 `fetchHomeworkReports()`、`fetchExamFilters()` 加载真实后端数据
- 页面新增 `isLoading` / `errorMessage` / `selectedFilters` / `filterType` 状态管理
- “全部作业 / 已生成报告”tab 改为触发真实 HTTP 请求，其中“已生成报告”会带 `generatedOnly=true`
- 新增 `teacher-end/src/test/homework-report.test.js`，覆盖“默认加载全部作业 + 切换到已生成报告后二次拉数”回归
- 修复后端 `server/services/teacherAppService.js` 中 `getTeacherHomeworkReports(query)` 未处理 `generatedOnly` 的契约缺口；现已将 `generatedOnly=true` 翻译为 `where.status = '已生成报告'`

验证结果：

- `npm run test:run` 通过（当前 `6/6`）
- `npm run build` 通过
- Chrome 已验证 `http://localhost:5054/homework-report` 首屏渲染真实后端 4 条作业数据
- Chrome 已验证切换“已生成报告”tab 后显示真实空态“暂无作业数据”
- 浏览器已直接验证真实接口 `/api/homeworks/reports?...&generatedOnly=true` 返回 `{ list: [], total: 0 }`

结论：

- `HomeworkReport.vue` 已从 mock 页面提升为真实 HTTP 页面
- 本次发现并修复了一个真实后端过滤缺口，而不只是前端页面问题

### 2.7 ExamReportDetail.vue 接入真实报告接口

已完成：

- 将 `teacher-end/src/views/ExamReportDetail.vue` 从直接依赖 `testReportData` 改为调用 `fetchExamReport(testId)`
- 详情页顶部考试信息、`classStats`、`weakPoints` 已优先接入真实 `/api/exams/:id/report`
- 保留兜底行为：当接口缺字段或请求失败时，页面仍可退回路由参数/原占位数据，避免白屏
- 更新 `teacher-end/src/test/test-report-detail.test.js`，改为校验 `fetchExamReport('5')` 被调用且真实报告字段可渲染

验证结果：

- `npm run test:run` 通过（当前 `6/6`）
- `npm run build` 通过
- Chrome 已验证 `http://localhost:5054/exam-report-detail?testId=5...` 标题展示真实后端考试名“期中考试”
- 浏览器已直接验证真实接口 `/api/exams/5/report` 返回 `name: '期中考试'`、`status: '阅卷进行中'`、`classStats` 与 `weakPoints`
- Chrome 已验证切换“单题分析”标签后页面正常显示题目列表与题目详情

当前限制：

- 题目明细已能稳定返回并渲染；若后续要进一步真实化，可考虑把 `classStats / weakPoints / students` 也改为基于真实统计而非固定示例值

---

## 3. 当前明确未完成的能力

当前这一轮教师端“去 mock / 接真实 API / 自动化回归 / Chrome 验证”主收口已完成，`/monitor`、`/report`、`/exam-report-detail`、`/homework-publish`、`/grading`、`/homework-report` 均已完成真实链路验证。

后续若继续深化，优先级建议转为：

1. 继续把教师端更多统计字段从示例值提升为真实计算值：
   - `TeachingMonitor` / `ExamReportDetail` 中的 `classStats`、`weakPoints` 等统计块
2. 扩展更细的异常态与空态覆盖：
   - 详情接口失败时的可视化错误提示
   - 首屏空数据 / 无班级 / 无练习 / 无校本卷场景
3. 做更广的逐页 Chrome 回归：
   - 精准教学
   - 个人中心
   - 其他尚未逐页复核的教师端路由

---

## 4. 开发注意事项

- 教师端真实页面必须坚持 `view -> services/api.js -> HTTP -> teacher backend` 的路径
- 对抽屉、Teleport、异步列表类页面，要警惕“隐藏但仍参与渲染”的空值访问
- 页面修复后必须执行最小闭环：
  - 修改代码
  - `npm run test:run`
  - `npm run build`
  - Chrome 页面验证
  - 同步更新 `docs/ai`
