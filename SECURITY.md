# Security Policy

感谢你帮助提升 Smart Teaching Platform 的安全性。

## Supported Scope

当前重点关注：

- 认证与授权
- JWT / session / refresh token 相关问题
- Prisma / PostgreSQL 数据访问安全
- 管理端敏感配置（尤其 AI 凭证）
- 依赖与供应链风险

## Reporting a Vulnerability

请**不要**在公开 Issue 中直接披露未修复的高危漏洞。

建议通过私下渠道联系仓库维护者，并尽量提供：

- 漏洞类型
- 影响范围
- 复现步骤
- 预期风险
- 修复建议（如果有）

## Sensitive Data Rules

请勿在仓库、Issue、PR、截图或日志中泄露：

- 真实数据库账号密码
- JWT Secret
- Redis 凭证
- 第三方 AI Provider API Key
- 生产环境域名下的敏感管理链接

## Local Development Reminder

在提交代码前，请确认：

- `.env` 未被提交
- 日志中未包含敏感 token
- 示例配置使用的是占位值
