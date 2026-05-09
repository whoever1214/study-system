# Teacher App

`teacher-end/` 是智慧教学平台教师端，基于 **Vue 3 + Vite**。

## Features

- 教学监控
- 考试总览 / 阅卷 / 成绩分析
- 作业发布与作业报告
- 试卷与班级分析
- 教师个人中心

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

- 启动教师端前端：`http://localhost:5054`
- 启动教师端后端：`http://localhost:5055`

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

## Notes

- 联合启动脚本：`scripts/dev.sh`
- API 封装：`src/services/api.js`
- 页面测试位于：`src/test/`

## Related Backend

教师端默认配套 `server/teacher-server.js`。
