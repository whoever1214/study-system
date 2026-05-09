# 智慧教学平台 · 项目工作计划（前后端/接口/AI 运维）

> 目标：统一学生端/教师端/admin 端，形成可执行的接口契约与后端实现路径。  
> 约束：Linux 原生部署（禁止容器），安全基线与分层强制。

---

## 1. 总体架构与边界
**前后端分离 + 统一业务后端 + 统一数据库（已定版）**

```
[Web 前端（学生/教师/admin）]
        |
        v
[统一 API 服务 / BFF]
   |         |             \
   v         v              v
[Auth]   [教学业务域]     [AI 管理域]
   |         |              |
   |         +-------+------+ 
   |                 |
   v                 v
[统一 PostgreSQL 数据库]  [模型提供方适配层]
          |
          v
       [Redis]
          |
          v
   [审计日志/监控系统]
```

### 当前架构判断（2026-04-28）

- 当前仓库已经存在三套开发态后端入口：`server/admin-server.js`、`server/student-server.js`、`server/teacher-server.js`
- 后端已接入正式数据库与 ORM：`server/prisma/schema.prisma`、`server/db/client.js`、`server/prisma/seed.js`
- 后端已形成 `routes -> services -> repositories` 的分层骨架，并已在 auth、admin、student、teacher、AI 管理域落地
- Redis 已实际接入 token session、logout revoke、dashboard 缓存，以及 AI 调用计数/限流相关能力
- 运行时代码已不再直接依赖 `server/data/*.js`；当前这些文件主要保留为 seed / fixture 来源，而非线上请求的数据源
- 因此项目现阶段更准确地属于：**“三端开发骨架完成、统一 PostgreSQL 数据底座已落地、前后端联调进行中；但各端前端接入真实 API 的程度不一致”**

详细规划见：`docs/ai/unified-backend-database-plan.md`

---

## 2. 强制规范（来自 study_system）
### 2.1 分层约束
- Controller：请求解析与响应组装
- Service：业务规则与流程编排
- Model/Repository：数据模型与持久化
- Utils：通用工具，不放业务逻辑
- 禁止跨层绕行调用

### 2.2 安全基线
- 敏感数据字段级加密（建议 AEAD：AES-256-GCM）
- JWT/RBAC，敏感操作服务端鉴权 + 授权
- 审计日志脱敏，记录关键操作
- 禁止明文密钥/令牌/密码

### 2.3 Linux 原生部署
- 仅支持 Linux 原生；禁止容器化
- 提供 `.env.example` 模板

---

## 3. 阶段计划（推荐顺序）

### Phase 0：规范与文档基线
- 输出前端风格指南（AI 可读）
- 输出接口契约模板与统一错误码规范

**当前状态：已完成**
- `docs/ai/frontend-style-guide.md` 已存在
- `docs/ai/api-contracts.md` 已建立教师端契约初稿

### Phase 1：领域模型与接口契约（优先）
**核心资源模型：**
- 用户/角色/权限
- 班级/学科/年级
- 考试/作业/试卷/题目
- 学生成绩/报告/学习轨迹
- **Admin 专属：APIKey / Provider / Quota / UsageLog / AuditLog**

**交付物：**
- 接口清单（路径/方法/请求/响应/错误码）
- 数据结构 JSON 规范

**当前状态：大部分完成**
- 教师端契约已整理到 `docs/ai/api-contracts.md`
- 学生端前端 service 契约已回写到 `docs/ai/api-contracts.md`
- 管理端 / 学生端 / 教师端的主要后端接口已落地
- 当前剩余问题主要不是“有没有接口”，而是文档与部分前端实现尚未完全追平真实后端状态

### Phase 2：学生端前端实现
- 以契约为准完成页面与交互
- Mock 数据严格对齐接口定义

**当前状态：进行中，已完成第一阶段骨架、核心页面与主要学习闭环**

已完成：
- 新建 `student-end/` Vue3 + Vite 应用
- 已建立学生端信息架构：`首页 / 成绩报告 / 错题本 / 学习任务 / 个人中心`
- 已建立学生端统一组件层：`AppNavBar.vue`、`DataCard.vue`、`StatusBadge.vue`
- 已建立学生端统一 service/mock 层：`student-end/src/services/api.js` + `services/mock/*.js`
- 已完成页面：
  - `HomePage.vue`（聚合摘要）
  - `ReportCenter.vue`（报告列表）
  - `ReportDetail.vue`（报告详情）
  - `ErrorBook.vue`（错题本）
  - `TaskCenter.vue`（学习任务）
  - `QuestionAnalysis.vue`（试题解析）
  - `RetryTraining.vue`（再练训练）
  - `TaskExecution.vue`（任务执行）
  - `PersonalCenter.vue`（个人中心）
- 已建立报告详情路由：`/reports/:id`
- 当前 student-end 可 `npm run build` 成功
- 已完成错题本 / 再练 / 试题解析链路的 `questionId` 语义修复，并验证前后端 mock / 内存数据一致
- 已重写 `TaskExecution.vue`：补齐加载态、失败态、提交错误提示、上一次执行记录、执行历史，以及“当前作答 / 处理结果 / 信心等级 / 当前卡点 / 执行记录”字段
- 已补 Vitest 回归：最新 `npm run test:run` 为 `6/6` 通过
- 已用 Chrome 访问 `http://localhost:5052/tasks/1/execute` 验证任务执行页可正常渲染任务上下文、目标、步骤和执行表单

未完成：
- 学生端底层已接入 PostgreSQL + Prisma，但学习闭环的深层业务模型仍以资源表 + JSON 结构承载，尚未完全细化为实体级表设计
- 学生端自动化测试体系仍需继续扩展到更多边界场景
- E2E 级真实 HTTP 回归、鉴权异常态、空状态覆盖仍待增强

### Phase 3：admin 独立端实现
- 新建 `admin/`
- 核心模块：
  - API Key 管理（创建/轮换/禁用/审计）
  - Provider 配置与路由策略
  - 使用统计/配额管理
  - 用户/角色/权限管理

**当前状态：已完成第一版独立端，并已接入真实管理后端**

已落地内容：
- 登录鉴权、路由守卫、权限判断
- 控制台 Dashboard
- 用户 / 角色 / 菜单 / 权限管理接口
- AI 凭证、Prompt、场景绑定、调用日志、监控概览、AI 测试接口

当前不足：
- 已建立最小自动化测试基线（Vitest），当前覆盖 Admin AI 关键路由访问控制，以及 `AI 测试` 页的发送主流程、`调用日志` 页的配置加载失败降级处理
- 当前 `admin` 端最新自动化结果为 `5/5` 通过
- 仍缺少 `AI 监控` 组件测试、更多 API 错误态测试与更完整的 E2E 覆盖
- 部分设计文档仍保留旧的 `provider` 命名与直连思路，需要按现状统一到 `credential / prompt / binding / chat` 术语
- Chrome 已验证 `AI 监控`、`调用日志`、`AI 测试` 页面可访问，但 AI 测试尚未实际发起外部模型请求（避免未确认的在线调用成本）

### Phase 4：后端实现 + 联调
- 分层落地（Controller/Service/Model/Utils）
- 安全基线接入（鉴权/审计/脱敏日志）
- 前后端联调与验收

**当前状态：进行中，后端数据库化已完成第一阶段，当前瓶颈转向前端真实接入与测试收口**

当前开发端口约定：
- Admin 前端：`5050`
- Admin 后端：`5051`
- 学生端前端：`5052`
- 学生端后端：`5053`
- 教师端前端：`5054`
- 教师端后端：`5055`

当前开发启动约定：
- `admin/` 下执行 `npm run dev`：同时启动 admin 前后端
- `student-end/` 下执行 `npm run dev`：同时启动学生端前后端
- `teacher-end/` 下执行 `npm run dev`：同时启动教师端前后端

### Phase 4.1：统一数据库建设（新增优先子阶段）

目标：把早期 `server/data/*.js` in-memory 数据实现升级为统一 PostgreSQL 数据底座，并保持三端路由分区不变。

技术路线已确认：

- 主数据库：PostgreSQL
- ORM / schema / migration：Prisma
- 缓存与会话增强：Redis（已完成基础接入，后续继续扩展）

实施优先级：

1. 身份与权限域：`users / roles / permissions / user_roles / role_permissions`
2. AI 管理域：`credentials / prompts / bindings / usage logs`
3. 教学组织与考试域：班级、学科、考试、试卷、成绩、报告
4. 学习闭环域：错题本、学习任务、再练、反馈、个人资料

当前结论：

- 当前项目已经不是“没有正式数据库”，而是“统一数据库已落地，但业务模型仍在持续细化”
- 当前项目不适合继续按学生端/教师端/admin 端分别维护独立数据源
- 正确方向仍然是：**一套统一数据库，三端按接口和权限分区访问**

交付基线：

- 统一数据库规划书：`docs/ai/unified-backend-database-plan.md`
- 数据 schema 与 migration（已落地第一批）
- Repository / Service 分层改造（已落地主要域）
- `.env.example` 与初始化数据脚本（已落地）
- Redis 接入（已完成基础接入，待继续扩展）

---

## 4. 接口规划（示例框架）
### 4.1 通用接口
- `POST /auth/login`
- `GET /auth/me`
- `POST /auth/logout`

### 4.2 业务接口
- `GET /classes`
- `GET /exams`
- `GET /homework`
- `GET /reports`

### 4.3 Admin 管理接口
- `POST /admin/apikeys`（创建）
- `PATCH /admin/apikeys/:id/rotate`（轮换）
- `PATCH /admin/apikeys/:id/disable`（禁用）
- `GET /admin/providers`（配置列表）
- `PATCH /admin/providers/:id`
- `GET /admin/usage`（调用统计）
- `GET /admin/audit-logs`

---

## 5. 数据安全与密钥管理
- API Key 必须加密存储（DEK/KEK 方案）
- 密钥生命周期：创建 → 轮换 → 吊销 → 审计
- 访问记录纳入审计日志

---

## 6. 验收与测试
- 路由与页面完整可访问
- 接口契约与 Mock 对齐
- 关键链路无控制台报错
- 后端鉴权生效，日志脱敏

---

## Progress Log
- YYYY-MM-DD：完成项 / 风险 / 下一步
- 2026-03-21：已完成教师端 API 层整理、TeachingMonitor 数据源改造、student-end 新骨架与核心页面（首页/报告列表/报告详情/错题本/学习任务）第一版 mock 驱动实现；风险：真实后端与统一契约仍未完全落地；下一步：补试题解析页与报告详情联动
- 2026-04-19：补充学生端现状核验，确认 `student-end` 已落地试题解析 / 再练训练 / 任务执行 / 个人中心等页面；完成错题本 / 再练页跳回试题解析时的 `questionId` 链路修复；已补 Vitest 最小回归测试，覆盖“错题本 → 再练 → 试题解析”和“学习任务 → 任务执行”两条主链路并通过；风险：HTTP 回环测试受当前环境网关 502 干扰；下一步：继续扩展真实联调覆盖
- 2026-04-26：完成三端开发态网络层与端口拆分：`admin 5050/5051`、`student 5052/5053`、`teacher 5054/5055`；学生端登录入口从 `/api/admin/auth/login` 调整为独立 `/api/auth/login`；后端拆出 `server/admin-server.js`、`server/student-server.js`、`server/teacher-server.js` 三个启动入口，并同步更新 Vite 代理与文档。
- 2026-04-26：补齐三端开发启动脚本，三端各自的 `npm run dev` 会同时拉起对应前后端，避免只启动前端导致接口端口空置或误连旧进程。
- 2026-05-03：完成学生端 Phase 4 一轮深化：重写 `TaskExecution.vue`，补齐加载/失败/提交异常态、历史记录与更完整执行表单；同步修复相关 Vitest 用例，`student-end` 最新 `npm run test:run` 为 `6/6` 通过，`npm run build` 通过，并已在 Chrome 中验证 `/tasks/1/execute` 页面可正常渲染。
- 2026-05-03：启动 Admin 开发服务并用 Chrome 验证 `AI 监控`（`/admin/ai/monitor`）、`调用日志`（`/admin/ai/log`）、`AI 测试`（`/admin/ai/chat`）页面均可访问；其中 `AI 测试` 仅做页面级验证，未发起真实外部模型请求以避免未确认成本。
- 2026-05-03：为 `admin/` 建立最小 Vitest 测试基线：新增 `test/test:run` 脚本、`jsdom` + `@vue/test-utils` + `vitest` 配置与 `src/test/setup.js`，首批补 `src/test/admin-ai-routes.test.js`，覆盖 Admin AI 关键路由的鉴权与权限控制；已验证 `npm run test:run` 为 `3/3` 通过，且 `npm run build` 通过。
- 2026-05-03：继续补强 Admin AI 前端测试与异常态：新增 `src/test/ai-chat-view.test.js` 覆盖 AI 测试页首个可用配置/模型加载与发送主流程，新增 `src/test/ai-log-list.test.js` 覆盖调用日志页在配置列表加载失败时仍展示错误提示并继续拉取日志；同步修复 `LogList.vue` 的配置加载降级处理。当前 `admin` 全量 Vitest 为 `5/5` 通过，并已再次用 Chrome 验证 `/admin/ai/log` 页面可正常访问。
- 2026-04-26：完成统一数据库现状核验，确认当前仓库已有三套开发态 API 服务，但数据层仍为 `server/data/*.js` 内存实现；已新增 `docs/ai/unified-backend-database-plan.md`，明确统一 PostgreSQL 数据底座、分阶段迁移策略与三端共享原则；风险：当前用户、反馈、AI 凭证、Prompt、绑定等写操作仍无法跨重启持久化；下一步：按已确认路线落地 PostgreSQL + Prisma，并在第二阶段接入 Redis。
- 2026-04-26：完成统一数据库第一批工程骨架落地：在 `server/` 下新增 `prisma/schema.prisma`、`prisma/seed.js`、`db/client.js`、`repositories/userRepository.js`、`services/authService.js`、`services/userService.js`、`.env.example` 与数据库引导文档，并为 `server/package.json` 增加 `db:generate / db:migrate / db:deploy / db:seed`；已验证 Prisma Client 可成功生成、关键新增 JS 文件语法通过；风险：当前业务路由仍未正式切换到 Prisma 服务层；下一步：迁移 `routes/auth.js` 与 `routes/users.js` 到新 repository/service 链路。
- 2026-04-26：已完成 `server/routes/auth.js` 与 `server/routes/users.js` 向 Prisma 服务层迁移：登录、`/me`、用户分页、详情、创建、更新、删除、状态切换已改走 `authService` / `userService` / `userRepository`；已通过 `node --check` 与模块导入验证；风险：当前运行仍依赖 PostgreSQL 已初始化并完成 seed，且教师端/学生端/AI 管理域路由尚未迁移；下一步：补实际数据库迁移文件并验证端到端接口联通。
- 2026-04-26：已补 `server/.env` 与首个 migration 文件 `server/prisma/migrations/20260426000100_init_identity_access/migration.sql`，仓库已具备“数据库一就绪即可执行 `db:deploy + db:seed`”的状态；已离线验证 seed 语法与 migration SQL 输出；风险：当前执行环境未提供 PostgreSQL 服务，且 `psql` / `pg_isready` 不可用，尚无法完成在线 migrate/seed 与接口联通验证；下一步：接入可用 PostgreSQL 后执行 `npm run db:deploy && npm run db:seed` 并跑 `/login`、`/me`、`/users` 端到端验证。
- 2026-04-26：已在当前环境完成 PostgreSQL 安装与联通验证：修复损坏的 NVIDIA apt 源后安装 PostgreSQL 16、创建 `smart_teaching_platform` 数据库并通过 Unix socket 方式连接；已执行 `npm run db:deploy` 与 `npm run db:seed` 成功；已修正 `server/package.json` 启动脚本统一加载 `.env`，并实测打通 `POST /api/admin/auth/login`、`GET /api/admin/auth/me`、`GET /api/admin/users`、`GET /api/admin/users/1`；风险：当前 `.env` 使用本机 Unix socket 连接，适合本机开发环境，不代表最终生产部署连接串；下一步：迁移教师端/学生端/AI 管理域路由到 Prisma 数据层。
- 2026-04-26：已完成教师端、学生端、AI 管理域向 Prisma 数据层迁移：新增第二批 schema/migration 覆盖 `teacher_resources`、`student_resources`、`feedback_records`、`ai_credentials`、`ai_models`、`ai_prompts`、`ai_bindings`、`ai_usage_logs`；已将 `routes/teacher.js`、`routes/student.js`、`routes/ai/*.js` 核心路由切换到 repository/service + PostgreSQL；已验证 teacher（备用端口 `5155`）的 `/api/me`、`/api/exams`，student 的 `/api/student/home/summary`、`/api/student/profile`、`/api/student/reports/1`，admin AI 的 `/api/admin/ai/prompts`、`/api/admin/ai/bindings`、`/api/admin/ai/monitor/overview`；风险：当前环境 `5055` 端口被外部服务占用，teacher 默认端口验证受限；下一步：继续清理残余 `server/data/*.js` 依赖，并规划 Redis 二阶段接入与真实 AI 调用日志积累。
- 2026-04-26：已完成残余运行时内存依赖清理与 Redis 二阶段基础接入：新增第三批 migration `20260426000300_add_menus_table`，将 `routes/roles.js`、`routes/permissions.js`、`routes/menus.js`、`routes/dashboard.js` 全部切换到 Prisma/service；运行时代码已不再直接依赖 `server/data/*.js`，仅 `prisma/seed.js` 继续作为种子来源读取；已安装并启动 Redis，接入 token session、logout revoke 与 `dashboard:overview` 缓存，并完成 Redis 行为验证；已解除 Docker 容器导致的 `5055` 端口冲突，teacher API 恢复默认端口；下一步：继续扩展 Redis 到 AI 调用计数/限流窗口，并逐步把 seed 来源从 `server/data/*.js` 迁到专用 fixtures。
- 2026-05-03：完成 Phase 1 基础设施环境验证：PostgreSQL 16 ✅、Redis ✅、数据库 3 个 migration 已应用、4 个种子用户已就绪、三端均可在开发态正常启动。确认教师端前端 `teacher-end/src/services/api.js` 仍使用 mock 数据，后端 `teacherAppService.js` 仍通过 `resourceRepository` 的 JSON blob 方式承载数据。
- 2026-05-03：完成 Phase 2 教师端后端重构 + 前端真实 API 切换：
  - 新增6张领域表（exams/papers/questions/homeworks/practices/school_papers）
  - 迁移 teacherAppService.js 从 resourceRepository JSON 改为直接 Prisma 查询
  - 更新 seed.js 为新增表添加种子数据
  - 重写 teacher-end/src/services/api.js 从 mock 改为 HTTP fetch 调用
  - 验证所有 API 接口通过（/me /exams /practices /homeworks /filters 等）
  - 启动 Phase 3：Chrome 端到端测试教师端页面
- 2026-05-03：完成 Phase 3 Chrome 端到端测试 + Phase 4 学生端验证：
  - 教师端首页 Chrome 测试通过：从 PostgreSQL 读取的真实数据展示正常
  - 用户信息（张老师/高三/数学/高三1班）✅
  - 考试学情（6次考试/平均分85.5/及格率92%）✅
  - 班级学情表格（高三1班/2班数据展示）✅
  - 教师端新增自动登录机制（authPromise 模式）
  - 学生端全部 5 个回归测试通过（vitest run）
  - 学生端构建通过（npm run build）
  - 教师端其他页面（教学监管/测试报告等）存在原有组件注册问题（FilterBar/DataTable 等未全局注册），需后续 OpenCode 修复
- 2026-05-03：继续深化学生端任务执行 / 异常态：
  - 重写 `student-end/src/views/TaskExecution.vue`，补齐加载态、失败态、提交错误提示、上一次执行记录、执行历史、作答区、信心等级与“当前卡点”字段
  - 保持前端走 `services/api.js -> /api/student/tasks/:taskId/execution*` 真实 HTTP 链路，不直接依赖 mock 数据
  - 修复学生端回归测试中的真实约束缺失：再练训练提交必须填写作答思路；任务执行提交必须填写“当前作答/处理结果”
  - 新增任务执行异常态回归：当选择“仍需继续处理”时，必须填写 `blocker`（当前卡点）
  - 验证 `student-end`：`npm run test:run` 通过（5 files / 6 tests passed），`npm run build` 通过
- 2026-05-03：完成教师端 `TeachingMonitor.vue` 稳定性修复与测试基线落地：
  - 修复 `teacher-end/src/views/TeachingMonitor.vue` 的 SFC 结构错误：补回缺失的 `<script setup>` / `</script>`，避免脚本未被 Vue 编译导致页面空白
  - 修复“练习月度情况”抽屉的首屏空值渲染问题：将 `practiceMonthly.data` 改为安全的 `practiceMonthlyItems` 计算属性，避免 `practiceMonthly === null` 时首屏白屏
  - 为 `teacher-end/` 补齐最小 Vitest 基线：新增 `test/test:run` 脚本、`vite.config.js` 中的 `test` 配置、`src/test/setup.js`
  - 新增并补强 `src/test/teaching-monitor.test.js`，当前覆盖四条回归：
    - “月度数据尚未返回时页面也能正常挂载、随后可渲染班级活跃数据”
    - “练习月度情况”抽屉切到图表后，关闭再打开会重置回默认“表格”视图
    - “练习查看明细”抽屉可从列表进入详情，关闭后重开恢复列表
    - “校本卷查看明细”抽屉可从列表进入详情，关闭后重开恢复列表
  - 修复 `openPracticeMonthly()`：每次打开抽屉时显式重置 `monthlyView = 'table'`，避免上次视图状态残留
  - 修复 `teacher-end/src/services/api.js` 自动登录路径错误：教师端开发态登录口由错误的 `/api/api/auth/login` 改回正确的 `/api/auth/login`
  - 修复教学监管页真实详情链路：点击练习/校本卷列表项时改为调用 `fetchPracticeDetail(id)` / `fetchSchoolPaperDetail(id)` 命中真实后端详情接口，而不再错误依赖列表项内嵌 `detail`
  - 为详情抽屉补加载态兜底，避免详情接口返回前出现空白区域
  - 验证 `teacher-end`：`npm run test:run` 当前 `10/10` 通过，`npm run build` 通过
  - Chrome 已验证 `http://localhost:5054/monitor`：页面恢复真实数据渲染，班级活跃指数可展示 `高三(1)班 / 高三(2)班`
  - Chrome 已验证月度抽屉可打开、可切到图表、关闭后再打开会恢复表格视图；真实月度数据当前展示 `2月 / 3月` 与学期统计 `8 / 85% / 85.5`
  - Chrome 已验证“练习查看明细 / 校本卷查看明细”两条抽屉均可打开列表、点击条目进入真实详情，并展示“班级总体情况 / 薄弱知识点 / 各题正答率”
- 2026-05-03：继续补强教师端 `TestReport -> ExamReportDetail` 链路验证：
  - 完成代码审计，确认 `TestReport.vue` 的“查看报告”会 `router.push('/exam-report-detail')` 并带上 `testId / subject / class` query
  - 新增 `teacher-end/src/test/test-report-detail.test.js`，覆盖“测试列表加载后点击查看报告会推送正确详情路由参数”和“详情页根据 `route.query.testId` 渲染考试信息”两条回归
  - 重新验证 `teacher-end`：`npm run test:run` 当前 `3/3` 通过，`npm run build` 通过
  - Chrome 再次验证 `/report -> /exam-report-detail` 链路可正常跳转，详情页标题与 query 正确，切换到“单题分析”标签后可展示“第1题 / 题目详情”
  - 结论：此前自动化观察到的“未跳转”并非业务 bug，而是工具在路由切换完成前过早读取页面状态
- 2026-05-03：完成教师端 `HomeworkPublish.vue` 真实 API 改造与回归验证：
  - 将页面从直接 import `homeworkPublishData/homeworkFilterOptions` 改为调用 `fetchHomeworkPublishList()`、`fetchHomeworkFilters()` 获取真实后端数据
  - 新增页面状态管理：`isLoading`、`errorMessage`、`selectedFilters`
  - 保留“全部 / 待发布 / 草稿箱”tab 的前端二次过滤，但列表底数改为真实 HTTP 返回结果
  - 新增 `src/test/homework-publish.test.js`，覆盖“真实列表加载 + 状态 tab 本地过滤”回归
  - 验证 `teacher-end`：`npm run test:run` 当前 `4/4` 通过，`npm run build` 通过
  - Chrome 已验证 `/homework-publish` 渲染真实后端数据，切换“待发布”tab 后仅展示对应 1 条作业卡片
- 2026-05-03：完成教师端 `ExamGrading.vue` 真实 API 改造与回归验证：
  - 将页面从直接 import `examGradingData` 改为调用 `fetchExamGrading(type)` 获取真实后端数据
  - 将 mock 时代的 `gradedPapers / totalPapers` 字段使用改为真实接口契约 `submitCount / totalCount`
  - 新增页面状态管理：`pendingExams`、`completedExams`、`isLoading`、`errorMessage`
  - 改为按 tab 懒加载：默认加载 `pending`，切到“已结束”时再请求 `completed`
  - 新增 `src/test/exam-grading.test.js`，覆盖“默认加载待阅卷 + 切换已结束 tab 后加载 completed 列表”回归
  - 验证 `teacher-end`：`npm run test:run` 当前 `5/5` 通过，`npm run build` 通过
  - Chrome 已验证 `/grading` 首屏展示真实后端数据（待阅卷 1，页面显示 `45/50`），切换“已结束”tab 后会加载 5 条已结束考试
  - 说明：浏览器开发态曾出现一次 Vite HMR 临时异常；整页重载后恢复正常，最终代码与打包结果稳定
- 2026-05-03：完成教师端 `HomeworkReport.vue` 真实 API 改造，并修复后端 `generatedOnly` 过滤契约：
  - 将页面从直接依赖 `homeworkReportData` mock 改为调用 `fetchHomeworkReports()`、`fetchExamFilters()` 加载真实后端数据
  - 页面新增 `isLoading`、`errorMessage`、`selectedFilters`、`filterType` 状态管理
  - “全部作业 / 已生成报告”tab 改为真实 HTTP 拉数，其中“已生成报告”会附带 `generatedOnly=true`
  - 新增 `src/test/homework-report.test.js`，覆盖“默认加载全部作业 + 切换到已生成报告后二次拉数”回归
  - 修复 `server/services/teacherAppService.js`：`getTeacherHomeworkReports(query)` 现支持 `generatedOnly=true -> where.status = '已生成报告'`
  - 验证 `teacher-end`：`npm run test:run` 当前 `6/6` 通过，`npm run build` 通过
  - Chrome 已验证 `/homework-report` 首屏渲染真实后端 4 条作业数据，切换“已生成报告”tab 后显示真实空态“暂无作业数据”
  - 浏览器已直接验证真实接口 `/api/homeworks/reports?...&generatedOnly=true` 返回 `{ list: [], total: 0 }`
- 2026-05-03：完成教师端 `ExamReportDetail.vue` 真实报告接口接入：
  - 将页面从直接依赖 `testReportData` 改为调用 `fetchExamReport(testId)`
  - 详情页顶部考试信息、`classStats`、`weakPoints` 已优先接入真实 `/api/exams/:id/report`
  - 更新 `src/test/test-report-detail.test.js`，改为校验 `fetchExamReport('5')` 被调用且真实报告字段可渲染
  - 验证 `teacher-end`：`npm run test:run` 当前 `6/6` 通过，`npm run build` 通过
  - Chrome 已验证 `/exam-report-detail?testId=5...` 标题展示真实后端考试名“期中考试”，并可切换到“单题分析”查看题目详情
  - 浏览器已直接验证真实接口 `/api/exams/5/report` 返回稳定的 `questions[].accuracy/answer/analysis`，页面“单题分析”中已不再出现“待补充”占位文案
