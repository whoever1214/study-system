# Smart Teaching Platform

智慧教学平台（Smart Teaching Platform）是一个面向学校教学场景的多端全栈项目，包含：

- **Admin 管理端**：平台配置、权限与 AI 能力管理
- **Teacher 教师端**：教学监控、考试阅卷、作业发布、报告分析
- **Student 学生端**：任务执行、学习报告、错题与练习体验
- **Node.js / Express 后端**：统一认证、业务 API、权限、数据聚合
- **PostgreSQL + Prisma**：结构化数据与迁移管理
- **Redis**：会话与缓存支持

## Repository Structure

```text
.
├── admin/          # Vue 3 + Vite 管理端
├── student-end/    # Vue 3 + Vite 学生端
├── teacher-end/    # Vue 3 + Vite 教师端
├── server/         # Express + Prisma API 服务
├── scripts/        # 联合启动脚本
├── docs/           # 项目文档
└── Documents/      # UI / 资料文件
```

## Tech Stack

### Frontend
- Vue 3
- Vite
- Vue Router
- Pinia（管理端）
- Element Plus（管理端）
- Vitest + jsdom

### Backend
- Node.js（ESM）
- Express
- Prisma ORM
- PostgreSQL
- Redis
- JWT + bcryptjs

## Development Ports

| App | Frontend | Backend |
| --- | --- | --- |
| Admin | `5050` | `5051` |
| Student | `5052` | `5053` |
| Teacher | `5054` | `5055` |

前端通过 Vite 代理 `/api` 到对应后端服务。

## Prerequisites

- Node.js 20+（建议与当前开发环境保持一致）
- npm 10+
- PostgreSQL 15+
- Redis 7+

## Quick Start

### 1. Clone and install

```bash
git clone <your-repo-url>
cd smart-teaching-platform

cd server && npm install
cd ../admin && npm install
cd ../student-end && npm install
cd ../teacher-end && npm install
```

### 2. Configure environment

后端配置文件示例位于：

- `server/.env.example`

复制并修改：

```bash
cd server
cp .env.example .env
```

需要至少配置：

- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `REDIS_URL`

其中 `JWT_SECRET` 为必填项；后端不再提供默认回退值，未配置时会直接启动失败。

### 3. Prepare database

```bash
cd server
npm run db:generate
npm run db:migrate
npm run db:seed
```

### 4. Start apps

#### Admin
```bash
cd admin
npm run dev
```

#### Student
```bash
cd student-end
npm run dev
```

#### Teacher
```bash
cd teacher-end
npm run dev
```

这些脚本会同时启动对应前端和后端。

## Common Commands

### Backend (`server/`)

```bash
npm run dev:admin
npm run dev:student
npm run dev:teacher
npm run db:generate
npm run db:migrate
npm run db:deploy
npm run db:seed
```

### Frontend apps

```bash
# admin/
npm run dev:frontend
npm run build
npm run test:run

# student-end/
npm run dev:frontend
npm run build
npm run test:run

# teacher-end/
npm run dev:frontend
npm run build
npm run test:run
```

## Database Highlights

当前 Prisma schema 覆盖的核心领域包括：

- 用户 / 角色 / 权限 / 菜单
- 会话与审计日志
- 教师 / 学生资源
- AI 凭证、模型、提示词、绑定、调用日志
- 考试、试卷、题目
- 作业、练习、校本试卷
- 学生任务、错题记录、学情报告

详见：`server/prisma/schema.prisma`

## Documentation

- `server/README.md`：后端说明
- `admin/README.md`：管理端说明
- `student-end/README.md`：学生端说明
- `teacher-end/README.md`：教师端说明
- `docs/ai/`：AI / 实施过程文档

## Contributing

欢迎通过 Issue / Pull Request 参与贡献。提交前请先阅读：

- [`CONTRIBUTING.md`](./CONTRIBUTING.md)
- [`SECURITY.md`](./SECURITY.md)

## Security Notice

请不要提交真实的数据库连接串、JWT 密钥、第三方 API Key 或生产环境配置。

## License

本仓库当前仍有大量功能未完善，准高三了，vibe coding比较慢，希望各位大佬出手相助。
