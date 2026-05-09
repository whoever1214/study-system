# Student App

`student-end/` 是智慧教学平台学生端，基于 **Vue 3 + Vite**。

## Features

- 学生任务视图
- 学情报告
- 错题与复盘相关页面
- 学生侧练习 / 提交 / 结果展示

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

- 启动学生端前端：`http://localhost:5052`
- 启动学生端后端：`http://localhost:5053`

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

## Stack

- Vue 3
- Vite
- Vue Router
- Vitest + jsdom

## Related Backend

学生端默认配套 `server/student-server.js`。
