# 学生端后端补齐计划

## 目标
- 依据 `student-end/src/services/api.js` 的真实字段依赖与 `docs/ai/api-contracts.md` 的学生端契约，补齐可运行的学生端后端接口。
- 在不破坏现有 admin 接口的前提下，于 `server/` 内新增 `/api/student/**` 路由，并通过独立学生后端入口对外提供 `5053` 端口。
- 保持统一响应风格，优先兼容学生端前端已使用的数据字段和筛选语义。

## 现状判断
- 学生端前端已具备页面、路由与 service 层，且已切换到真实 HTTP service。
- `server/` 当前已具备学生端业务路由，并通过 `student-server.js` 作为独立开发入口。
- 接口规范已明确学生端核心路径：报告、错题本、学习任务、首页摘要；前端代码还额外依赖个人中心、帮助文章、反馈与资料更新能力。
- 当前学生端接口已接入统一 PostgreSQL + Prisma；运行时代码主要经由 `server/routes/student.js`、`server/services/studentAppService.js` 与 repository / Prisma 数据层工作。
- 但学生端学习闭环数据当前仍有相当部分以 `student_resources` 资源表 + JSON 结构承载，尚未完全细化为实体级业务表。

## 实施范围
### 1. 鉴权与授权
- 复用现有 JWT 鉴权中间件。
- 增加基于角色的学生端访问约束，确保 `/api/student/**` 默认要求学生身份访问。

### 2. 数据层
- 当前已通过 PostgreSQL + Prisma 承接学生端数据模型。
- 下一阶段应将学生端数据从“资源表 + JSON 结构”继续细化为更清晰的正式领域模型，包括：
  - 报告筛选 / 报告列表 / 报告详情 / 试题解析
  - 错题本筛选 / 错题列表
  - 学习任务筛选 / 任务列表
  - 学生资料 / 帮助文章 / 反馈记录
- 保留可变更行为：加入复盘、再练、任务提交、资料更新、反馈提交。
- 数据库总规划参考：`docs/ai/unified-backend-database-plan.md`

### 3. 路由层
- 新增 `server/routes/student.js`，实现以下接口：
  - `GET /api/student/home/summary`
  - `GET /api/student/reports/filters`
  - `GET /api/student/reports`
  - `GET /api/student/reports/:reportId`
  - `GET /api/student/reports/:reportId/questions/analysis`
  - `GET /api/student/reports/:reportId/questions/:questionId`
  - `POST /api/student/reports/:reportId/questions/:questionId/review`
  - `GET /api/student/error-book/filters`
  - `GET /api/student/error-book`
  - `GET /api/student/error-book/:errorId`
  - `POST /api/student/error-book/:errorId/retry`
  - `GET /api/student/error-book/:errorId/retry-training`
  - `POST /api/student/error-book/:errorId/retry-training/submit`
  - `GET /api/student/tasks/filters`
  - `GET /api/student/tasks`
  - `GET /api/student/tasks/:taskId`
  - `POST /api/student/tasks/:taskId/continue`
  - `GET /api/student/tasks/:taskId/execution`
  - `POST /api/student/tasks/:taskId/execution/submit`
  - `GET /api/student/profile`
  - `PATCH /api/student/profile`
  - `GET /api/student/help/articles`
  - `POST /api/student/feedback`

### 4. 接入层
- 在 `server/student-server.js` 中挂载学生端路由与独立鉴权入口 `/api/auth/*`。
- 保持现有 `/api/admin/**` 不变，避免影响管理端。

## 关键实现原则
- 返回结构统一为 `{ code, message, data }`。
- 列表接口统一返回 `{ list, total }` 到 `data` 字段中。
- 保持前端真实字段名不变，不引入 snake_case。
- 兼容当前筛选语义：`"全部"` 视为不过滤。
- 对缺失资源返回 404，对无权限访问返回 403。

## 验证计划
- 使用 LSP 诊断检查修改后的 `server/` 文件。
- 启动本地服务后，使用学生账号登录并验证核心接口：
  - 报告列表
  - 试题加入复盘
  - 错题再练提交流程
  - 任务执行提交流程
  - 个人资料读取与更新
- 确认返回结构与文档/前端 service 预期一致。

## 风险提示
- 当前学生端虽然已具备正式持久化能力，但资源表承载过重，后续若继续堆 JSON 结构，会增加统计查询与跨域建模复杂度。
- 学生端不应单独建设独立数据库，应继续纳入整套系统统一数据库方案，避免与教师端、admin 端形成重复模型与数据孤岛。
- 当前前端真实 HTTP 链路已建立，后续改造应优先保持接口语义兼容，避免因后端实体化重构破坏现有页面。
