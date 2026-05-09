# 数据库基线引导

当前已完成的第一批数据库工程骨架：

- `prisma/schema.prisma`：统一 PostgreSQL schema 第一版
- `prisma/seed.js`：身份权限域种子数据
- `db/client.js`：PrismaClient 单例
- `repositories/userRepository.js`：用户访问层起点
- `services/authService.js`：认证服务层起点
- `services/userService.js`：用户序列化服务层起点
- `.env.example` / `.env`：数据库、JWT、Redis 环境模板
- `prisma/migrations/20260426000100_init_identity_access/migration.sql`：首个身份权限域迁移文件

当前已补充完成的第二批数据库迁移：

- `prisma/migrations/20260426000200_extend_teacher_student_ai/migration.sql`：教师端 / 学生端 / AI 管理域扩展表

当前已补充完成的第三批数据库迁移：

- `prisma/migrations/20260426000300_add_menus_table/migration.sql`：Admin 菜单表

## 建议初始化流程

1. 检查 `server/.env` 中的 `DATABASE_URL`、`JWT_SECRET`、`JWT_EXPIRES_IN`
2. 配置本地 PostgreSQL 数据库
3. 在 `server/` 下执行：

```bash
npm run db:generate
npm run db:migrate -- --name init_identity_access
npm run db:seed
```

## 当前范围

本轮已落地统一数据库第一阶段的基础设施与“身份/权限域”首批 schema，并完成 `routes/auth.js`、`routes/users.js` 到 Prisma service/repository 链路的迁移。

## 当前验证状态

- 已离线验证：
  - Prisma Client 可生成
  - 首个 migration SQL 已固化入仓库
  - `auth/users` 新链路相关文件语法与模块导入通过
- 已在线验证：
  - PostgreSQL 16 已安装并完成初始化
  - `db:deploy` 与 `db:seed` 已执行成功
  - admin 端：`/api/admin/auth/login`、`/api/admin/auth/me`、`/api/admin/users`、`/api/admin/ai/prompts`、`/api/admin/ai/bindings`、`/api/admin/ai/monitor/overview` 已验证
  - admin 元数据：`/api/admin/roles`、`/api/admin/permissions/tree`、`/api/admin/menus`、`/api/admin/dashboard/overview` 已验证
  - student 端：`/api/student/home/summary`、`/api/student/profile`、`/api/student/reports`、`/api/student/reports/1` 已验证
  - teacher 端：`/api/me`、`/api/exams` 已验证成功；当前默认端口 `5055` 已恢复正常
  - Redis：登录 session、logout 撤销、`dashboard:overview` 缓存已验证

## 当前环境注意事项

- 当前 `.env` 使用 Unix socket 方式连接 PostgreSQL，适合本机开发环境
- 当前环境中的 `5055` 端口冲突已解除，teacher API 已恢复默认端口运行
- Redis 已安装并运行，`REDIS_URL` 指向本机 `redis://127.0.0.1:6379`

尚未完成：

- 更细粒度的 Redis 能力扩展（AI 配额、限流窗口、更多页面缓存）
- 将 seed 对 `server/data/*.js` 的依赖进一步沉淀为专用 fixtures/seed sources
