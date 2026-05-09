# Admin App

`admin/` 是智慧教学平台管理端，基于 **Vue 3 + Vite + Pinia + Element Plus**。

## Features

- 平台管理
- 权限 / 菜单管理
- AI 凭证、模型、提示词与绑定管理
- 配置与审计相关页面

## Development

### Install

```bash
npm install
```

### Run

```bash
npm run dev
```

该命令会：

- 启动管理端前端：`http://localhost:5050`
- 启动管理端后端：`http://localhost:5051`

仅启动前端：

```bash
npm run dev:frontend
```

### Build / Test

```bash
npm run build
npm run test
npm run test:run
```

## Environment

当前目录包含：

- `.env`
- `.env.development`
- `.env.production`

已知变量：

- `VITE_API_BASE_URL`
- `VITE_APP_TITLE`

## Stack

- Vue 3
- Vite
- Vue Router
- Pinia
- Element Plus
- Vitest

## Related Backend

管理端默认配套 `server/admin-server.js`。
