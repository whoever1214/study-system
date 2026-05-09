# Server

`server/` 是智慧教学平台的后端服务，基于 **Node.js + Express + Prisma + PostgreSQL** 构建，负责：

- 认证与会话管理
- Admin / Student / Teacher API
- 权限、菜单与审计
- 教学数据聚合
- AI 配置与调用日志管理

## Stack

- Express
- Prisma
- PostgreSQL
- Redis
- JWT
- bcryptjs

## Entry Points

- `index.js`：总入口
- `admin-server.js`：管理端 API
- `student-server.js`：学生端 API
- `teacher-server.js`：教师端 API
- `createApp.js`：应用初始化逻辑

## Scripts

```bash
npm run dev
npm run dev:admin
npm run dev:student
npm run dev:teacher
npm run start
npm run start:admin
npm run start:student
npm run start:teacher
npm run db:generate
npm run db:migrate
npm run db:deploy
npm run db:seed
```

## Environment Variables

参考 `server/.env.example`：

```env
DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5432/smart_teaching_platform?schema=public"
JWT_SECRET="replace-with-strong-jwt-secret"
JWT_EXPIRES_IN="24h"
REDIS_URL="redis://127.0.0.1:6379"
```

注意：`JWT_SECRET` 为必填项。后端已移除默认密钥 fallback，未配置时服务会直接报错退出。

## Database Workflow

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

生产环境使用：

```bash
npm run db:deploy
```

## Main Directories

```text
server/
├── routes/         # 路由层
├── services/       # 业务逻辑层
├── repositories/   # 数据访问层
├── prisma/         # Schema / migration / seed
├── db/             # 数据库客户端封装
├── cache/          # 缓存相关
├── fixtures/       # 夹具或示例数据
├── seed-sources/   # 种子数据来源
└── utils/          # 通用工具
```

## API Conventions

项目当前采用多端 API 设计：

- Admin backend: `5051`
- Student backend: `5053`
- Teacher backend: `5055`

通常前端通过 `/api` 代理访问，不直接写死完整地址。

## Notes

- Prisma schema: `prisma/schema.prisma`
- Seed script: `prisma/seed.js`
- 本目录下 `.env` 仅用于本地开发，切勿提交真实生产密钥。
