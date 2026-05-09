# Contributing

感谢你关注 Smart Teaching Platform。

## Before You Start

请先确认：

- 你了解该仓库是多端项目（admin / student / teacher / server）
- 变更涉及接口时，前后端需要同步验证
- 不要提交真实密钥、数据库连接串或生产配置

## Recommended Workflow

1. Fork / 创建分支
2. 在对应子项目目录安装依赖
3. 完成修改后运行最小验证集
4. 提交 Pull Request，并说明改动范围与验证结果

## Branch Naming

建议使用：

- `feature/<name>`
- `fix/<name>`
- `docs/<name>`
- `refactor/<name>`

## Commit Message

建议采用简洁前缀：

- `feat:`
- `fix:`
- `docs:`
- `refactor:`
- `test:`
- `chore:`

例如：

```text
feat: add teacher homework publish api integration
fix: correct admin auth route proxy
docs: rewrite project readme for monorepo structure
```

## Minimum Checks Before PR

如果你修改了某个子项目，至少执行对应检查：

### Frontend

```bash
npm run build
npm run test:run
```

### Backend

```bash
npm run db:generate
npm run db:migrate
```

如变更了 seed / schema，请补充说明。

## Pull Request Checklist

提交 PR 时建议包含：

- 改动背景
- 影响范围（admin / student / teacher / server）
- 是否涉及数据库 schema
- 是否涉及环境变量
- 本地验证方式与结果
- 如有 UI 变更，附截图

## Documentation

若你修改了：

- 启动方式
- 环境变量
- 目录结构
- API 约定

请同步更新相应 README 或 docs 文档。
