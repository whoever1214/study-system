# 智慧教学平台统一后端数据库规划书

> 适用范围：学生端、教师端、admin 端  
> 规划目标：将早期三端共享的 in-memory 数据实现，升级为统一的、可持续演进的正式后端数据底座。  
> 更新日期：2026-04-28

---

## 1. 结论摘要

当前仓库**并非没有后端**，而且**正式数据库骨架已经落地**。

现状更准确地说是：

- 前端层面已拆分为三端：教师端（`teacher-end/`）、学生端（`student-end/`）、admin 端（`admin/`）
- 后端开发态已拆分为三套入口：
  - `server/admin-server.js`
  - `server/student-server.js`
  - `server/teacher-server.js`
- 三套接口背后已接入 PostgreSQL + Prisma，关键文件包括：
  - `server/prisma/schema.prisma`
  - `server/db/client.js`
  - `server/prisma/seed.js`
  - `server/repositories/*.js`
- 服务层和 repository 分层已在 auth、admin、student、teacher、AI 管理域落地
- Redis 已接入 token session、logout revoke、dashboard 缓存，以及 AI 调用计数/限流相关能力
- `server/data/*.js` 已不再是运行时主数据源，当前更多承担 seed / fixture 来源角色

因此，这套系统目前属于：

> **“统一 PostgreSQL 数据底座已落地，三端后端已接上正式持久化，但领域模型仍在持续细化与去资源表化”的阶段。**

---

## 2. 现状证据

### 2.1 已存在三套后端入口，但不是统一数据底座

- `server/admin-server.js`：挂载 `/api/admin/**`
- `server/student-server.js`：挂载 `/api/auth`、`/api/student/**`
- `server/teacher-server.js`：挂载 `/api/auth`、教师端业务接口

说明当前已有“按端口拆分的开发后端”，但还不是“按领域沉淀的统一后端平台”。

### 2.2 当前数据层已完成从内存实现向 Prisma 持久化的第一阶段迁移

当前关键文件：

- `server/prisma/schema.prisma`
- `server/db/client.js`
- `server/prisma/seed.js`
- `server/repositories/userRepository.js`
- `server/repositories/resourceRepository.js`
- `server/repositories/aiRepository.js`
- `server/repositories/adminMetaRepository.js`

历史内存文件（当前主要作为 seed / fixture 来源保留）：

- `server/data/users.js`
- `server/data/student.js`
- `server/data/teacher.js`
- `server/data/credentials.js`
- `server/data/prompts.js`
- `server/data/bindings.js`
- `server/data/roles.js`
- `server/data/menus.js`
- `server/data/aiLogs.js`

当前状态说明：

- 运行时主路径已不再直接从 route 层操作这些内存文件
- 持久化路径已统一收敛为 Prisma + PostgreSQL
- 这些内存数据文件尚未完全删除，是因为 seed / fixture 迁移仍在进行中

### 2.3 当前接口已具备持久化保障，但业务建模仍有继续细化空间

例如：

- `server/routes/auth.js`：登录已依赖 `authService` + `userRepository`
- `server/routes/student.js`：反馈提交、复盘、再练、任务处理、资料修改已走 service 层，并持久化到 PostgreSQL
- `server/routes/users.js`：admin 用户管理已走 Prisma 数据访问层

这意味着当前系统已经不是“纯展示原型”，而是**已经完成正式数据库接入，并进入数据模型优化阶段**。

---

## 3. 统一数据库建设目标

目标不是简单“给每个端加表”，而是建立一套面向三端共享的统一后端数据模型。

### 3.1 核心目标

1. **统一身份体系**：学生、教师、管理员使用同一套账户、角色、权限模型
2. **统一教学域模型**：班级、学科、考试、作业、试题、成绩、错题、任务避免多端重复建模
3. **统一 AI 运维模型**：admin 端管理的 Provider、密钥、Prompt、绑定、日志有正式存储
4. **统一审计与可追溯**：敏感操作、登录、配置变更、AI 调用都可审计
5. **统一扩展方式**：后续接入移动端、小程序或更多教务模块时，无需重建数据底座

### 3.2 非目标

以下内容不在本次规划的第一阶段强制落地范围内：

- 数据仓库 / BI 专题分析平台
- 大模型向量库
- 全量微服务拆分
- 容器化改造

本次优先级是：

> **继续把“已落地的统一数据库骨架”推进成“领域模型更清晰、前后端接入更完整的正式业务后端”。**

---

## 4. 已确认技术路线

本项目统一数据库方案现已定版为：**PostgreSQL + Prisma + 二阶段 Redis**。

结合当前项目形态（Node.js + Express + 三端前端、Linux 原生部署、当前规模中等），以下路线作为后续实施基线执行。

### 4.1 主数据库：PostgreSQL

确认原因：

- 关系建模能力强，适合用户、权限、班级、考试、作业、成绩等核心业务
- JSONB 支持较好，适合存放题目快照、AI 配置扩展字段、审计上下文
- 事务、索引、约束能力完整，适合管理后台和教学业务并存的场景
- 后续若做统计分析、全文检索、分区表，也更容易扩展

### 4.2 ORM / 数据访问层：Prisma

确认原因：

- 对 Node.js / TypeScript 生态友好
- schema 清晰，适合把当前内存数据迁移为正式模型
- migration 成熟，适合文档化和环境一致性管理
- 对中后台项目的上手成本低于手写 SQL + Repository 全量自建

> 即使短期内业务层仍保留 JavaScript，也以 Prisma 作为 schema、migration 与数据库访问基线工具；后续再逐步推进 TypeScript 化。

### 4.3 缓存与会话：Redis（第二阶段接入）

用途：

- 登录态黑名单 / token 失效控制
- 热点统计缓存
- AI 调用限流 / 配额计数
- 验证码、幂等键、短时任务状态

说明：Redis 不作为数据库一期阻塞条件，但作为既定二阶段能力纳入架构和目录预留。

---

## 5. 统一逻辑架构

当前“按端拆入口、按文件堆数据”的方式，后续统一收敛为“一个统一业务后端 + 多端路由分区 + 一个统一数据库”。

### 5.1 目标结构

```text
前端层
├── 学生端 student-end/
├── 教师端 teacher-end/
└── admin 端 admin/

接入层
└── 统一 API 服务（保留 /api/student、/api/admin、/api/teacher 路由分区）

业务层
├── auth 模块
├── identity 模块（用户/角色/权限）
├── academic 模块（学校/年级/班级/学科）
├── assessment 模块（考试/试卷/题目/成绩/报告）
├── learning 模块（错题本/学习任务/反馈/个人中心）
└── ai-admin 模块（Provider/密钥/Prompt/绑定/日志）

数据层
├── PostgreSQL
└── Redis（既定第二阶段）
```

### 5.2 为什么不建议继续三套独立数据源

如果学生端、教师端、admin 端未来各自独立建库，会出现几个明显问题：

- 用户与角色重复维护
- 班级、考试、成绩数据在学生端与教师端重复存储
- admin 端配置的 AI 能力无法自然下发到教师端 / 学生端业务场景
- 审计链路断裂，无法形成统一运维视图

所以正确方向应是：

> **库统一、领域分模块、接口按端划分，而不是“三端三库”。**

---

## 6. 统一数据模型规划

以下为一期核心实体。

## 6.1 身份与权限域

### 核心表

- `users`：统一用户表
- `roles`：角色表
- `permissions`：权限点表
- `user_roles`：用户角色关联
- `role_permissions`：角色权限关联
- `sessions`：会话 / refresh token / 登录态记录
- `audit_logs`：审计日志

### 统一原则

- 学生、教师、admin 都是 `users` 中的不同角色或用户类型
- 不再让不同端维护各自独立用户数据源
- 所有敏感管理动作都记入 `audit_logs`

## 6.2 教学组织域

### 核心表

- `schools`
- `grades`
- `classes`
- `subjects`
- `teacher_class_subjects`：教师-班级-学科任教关系
- `student_profiles`：学生扩展资料
- `teacher_profiles`：教师扩展资料

### 统一原则

- 登录主信息放在 `users`
- 端侧差异资料放 profile 扩展表
- 班级、学科、年级统一由公共组织域管理

## 6.3 考试与作业域

### 核心表

- `exams`
- `exam_classes`：考试覆盖班级
- `papers`
- `paper_questions`
- `question_knowledge_points`
- `student_exam_scores`
- `student_question_results`
- `reports`
- `report_highlights`
- `homeworks`
- `homework_assignments`
- `homework_submissions`

### 统一原则

- 教师端看班级统计，学生端看个人结果，本质上来源于同一批考试与作业事实表
- 不再分别维护教师端 mock 成绩和学生端 mock 成绩

## 6.4 学习闭环域

### 核心表

- `error_book_items`
- `retry_trainings`
- `retry_training_submissions`
- `learning_tasks`
- `task_executions`
- `feedback_records`
- `help_articles`

### 统一原则

- 错题本应从真实答题记录或成绩明细派生，而不是独立手写一份数据
- 学习任务与错题复盘要能回溯到考试、作业、题目、知识点

## 6.5 AI 管理域

### 核心表

- `ai_providers`
- `ai_provider_credentials`
- `ai_models`
- `ai_prompts`
- `ai_bindings`
- `ai_usage_logs`
- `ai_quota_policies`

### 特别说明

- 密钥只存**密文**与必要的指纹/摘要，不存可直接回显的明文
- 将当前 `server/data/credentials.js`、`prompts.js`、`bindings.js`、`aiLogs.js` 替换为正式表

---

## 7. 三端如何共享这套数据库

### 7.1 学生端

主要读取 / 写入：

- 学生个人资料
- 报告列表与报告详情
- 错题本
- 再练训练
- 学习任务
- 反馈记录

### 7.2 教师端

主要读取 / 写入：

- 教师资料
- 任课班级与学科关系
- 考试与作业统计
- 班级活跃数据
- 报告聚合视图

### 7.3 admin 端

主要读取 / 写入：

- 用户 / 角色 / 权限
- 菜单 / 系统配置
- AI Provider / Key / Prompt / Binding / UsageLog
- 审计与监控数据

### 7.4 共用原则

三端共用一库，但通过以下方式隔离：

- **接口分区隔离**：`/api/student`、`/api/teacher`、`/api/admin`
- **权限模型隔离**：角色与权限控制访问边界
- **数据范围隔离**：教师只看自己班级，学生只看自己数据，admin 可管理全局

---

## 8. 分阶段落地计划

## Phase 0：数据库基线设计（已完成）

交付物：

- `docs/ai/unified-backend-database-plan.md`（本文件）
- ER 草案
- 表命名规范
- 审计与密钥存储规范

输出重点：

- 明确统一领域边界
- 明确哪些内存文件将被哪些正式表替代

## Phase 1：身份权限域落地（已完成第一阶段）

优先原因：

- 三端登录都依赖用户体系
- admin 的用户管理、角色权限、登录鉴权都已经存在接口雏形

实施内容：

- 落地 `users / roles / permissions / user_roles / role_permissions`
- 将 `server/data/users.js`、`roles.js`、`permissions.js` 替换为 DB 访问
- 保留现有登录接口路径，先不破坏前端

## Phase 2：AI 管理域落地（已完成第一阶段）

优先原因：

- admin 端写操作多，且涉及密钥、Prompt、绑定关系，最不能长期放在内存里

实施内容：

- 落地 `ai_providers / ai_provider_credentials / ai_prompts / ai_bindings / ai_usage_logs`
- 增加密钥加密存储方案
- 为 AI 日志与用量统计预留索引

## Phase 3：教学组织与考试域落地（进行中）

实施内容：

- 落地学校、年级、班级、学科、教师任教关系
- 落地考试、试卷、题目、成绩、报告核心表
- 将教师端和学生端当前的静态成绩/报告数据并表建模

## Phase 4：学习闭环域落地（进行中）

实施内容：

- 错题本
- 再练训练
- 学习任务
- 个人资料修改
- 反馈记录

## Phase 5：缓存、审计、性能优化（已完成基础接入，继续深化）

实施内容：

- Redis 接入
- 热点统计缓存
- 审计日志检索优化
- 关键列表分页、索引、慢查询治理

---

## 9. 迁移策略

因为当前项目已经有运行中的 mock / in-memory 逻辑，所以不能粗暴“一次性全部推翻”，应采用渐进迁移。

### 9.1 迁移原则

1. **接口路径不先改**：优先保持前端调用不变
2. **先替换数据源，再优化结构**
3. **先高价值可变数据，后静态展示数据**
4. **先 admin 和 auth，再 student / teacher 业务域**

### 9.2 实施步骤

1. 建立 Prisma schema 与首批 migration
2. 引入 `server/db/` 或 `server/repositories/` 层
3. 把 `routes -> data/*.js` 的直接依赖改为 `routes -> service -> repository`
4. 为每个内存数据文件建立“替换映射表”
5. 逐步删除 in-memory 写逻辑

### 9.3 内存文件替换映射

| 当前文件 | 目标去向 |
|---|---|
| `server/data/users.js` | `users`、`user_roles`、`teacher_profiles`、`student_profiles` |
| `server/data/roles.js` | `roles` |
| `server/data/permissions.js` | `permissions`、`role_permissions` |
| `server/data/student.js` | `reports`、`error_book_items`、`learning_tasks`、`feedback_records` 等 |
| `server/data/teacher.js` | `classes`、`subjects`、`exams`、`student_exam_scores`、`reports` 等 |
| `server/data/credentials.js` | `ai_provider_credentials` |
| `server/data/prompts.js` | `ai_prompts` |
| `server/data/bindings.js` | `ai_bindings` |
| `server/data/aiLogs.js` | `ai_usage_logs` / `audit_logs` |

---

## 10. 安全与合规要求

### 10.1 密钥与凭证

- AI Provider Key 不允许明文持久化展示
- 数据库存储密文 + 指纹 + 创建/轮换时间
- 应设计密钥轮换能力

### 10.2 密码与认证

- 继续使用哈希密码，不可逆存储
- 补充 refresh token / session 管理机制
- 重要账号操作写入审计日志

### 10.3 审计日志

以下操作必须审计：

- 登录 / 登录失败
- 用户创建、禁用、角色变更
- AI 密钥创建、轮换、删除
- Prompt / Binding 变更
- 高风险配置修改

### 10.4 数据范围控制

- 学生只能访问自己的报告、错题、任务、资料
- 教师只能访问授权班级、学科的数据
- admin 拥有全局管理权限，但也要保留审计记录

---

## 11. 目录演进方案

后续把当前 `server/` 逐步整理为：

```text
server/
├── app/
│   ├── routes/
│   ├── controllers/
│   ├── services/
│   ├── repositories/
│   ├── middleware/
│   └── schemas/
├── db/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   └── client.js
├── utils/
├── admin-server.js
├── student-server.js
├── teacher-server.js
└── createApp.js
```

这样做的价值在于：

- 路由不再直接操作内存数据
- 数据访问逻辑从业务逻辑中剥离
- 后续即使继续保留三套入口，也仍共享同一套服务层与数据库层

---

## 12. 验收标准

统一数据库一期落地完成时，至少应满足以下标准：

### 功能标准

- 三端登录基于统一用户表
- admin 用户/角色/权限管理写入正式数据库
- AI 凭证、Prompt、绑定配置可持久化
- 学生资料修改、反馈提交可持久化
- 教师端与学生端至少有一条共享业务链路使用同一批正式业务数据

### 工程标准

- 有数据库 schema
- 有 migration
- 有 `.env.example`
- 有初始化 seed 方案
- 有 Repository / Service 分层

### 运维标准

- 服务重启后数据不丢失
- 敏感字段密文存储
- 关键管理动作可审计

---

## 13. 当前执行优先级

为兼顾风险和收益，按下面顺序推进：

1. **先建统一数据库 schema 与 migration 机制**
2. **先迁 admin + auth**，因为这部分写操作最多、风险最高
3. **再迁学生端个人资料 / 反馈 / 错题本等高价值可变数据**
4. **最后迁教师端统计与考试报表聚合**

原因很直接：

- admin 和 auth 是整个平台的控制面
- 学生端有真实用户交互，持久化价值很高
- 教师端多数页面目前偏统计展示，可以在统一模型稳定后再做聚合迁移

---

## 14. 最终判断

这套系统现在**已经有正式数据库方案与落地代码**。

所以当前更准确的判断是：

- **不是完全没有后端**
- **也不是没有统一数据库**
- **而是统一数据库已经落地，接下来重点是继续细化领域模型、减少资源表承载、提升三端前端接入一致性**

从现在开始，把项目定义从：

> “三端页面 + in-memory 开发接口”

更新为：

> “三端共享统一业务后端与统一 PostgreSQL 数据底座，并持续从资源表/fixture 过渡到更细领域模型的正式系统”。
