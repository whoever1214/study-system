# 智慧教学平台 · Admin管理端 前后端及接口详细设计文档

> 本文档为Admin管理端的完整设计规范，遵循项目现有设计风格（天蓝色主色 + 玻璃拟态 + 柔和渐变背景），复用 `teacher-end/src/styles/main.css` 中的 CSS 变量与组件规范。
> 
> 适用范围：学生端 / 教师端 / admin 端
> 
> 最新更新：2026-04-28

> **实现现状说明（重要）**：本文档大部分内容是 admin 端的详细设计稿，其中“页面规划”“接口设计”“目录结构”有很强的目标态属性。当前仓库真实落地情况需要以 `admin/src/router/index.js`、`admin/src/views/**`、`admin/src/api/**`、`server/admin-server.js` 为准。
>
> 当前已经真实落地的 admin 范围包括：
>
> - 登录页 `views/auth/Login.vue`
> - Dashboard `views/dashboard/Dashboard.vue`
> - 用户 / 角色 / 菜单管理
> - AI 凭证配置页（当前实际页面为 `views/settings/ApiKeysView.vue`）
> - Prompt 模板、场景绑定、AI 监控、调用日志、AI 测试
>
> 当前未完全按本设计稿落地的部分包括：
>
> - 早期文档中的 `provider` 命名与页面结构，现已被更接近真实业务的 `credential / prompt / binding / monitor / log / chat` 结构替代
> - 文档中部分接口示例是目标态字段，并不等于当前后端逐字段返回结果
>
> 因此，本文件适合作为“admin 设计总览”，但若用于继续开发或联调，请以实际代码和路由为准。

---

## 一、项目概述与定位

### 1.1 Admin端定位

Admin管理端是智慧教学平台的**后台管理系统**，独立部署，路由前缀 `/admin`，负责：
- 系统管理（用户、角色、菜单）
- AI服务管理（API供应商、密钥、Prompt模板、场景绑定）
- 数据统计与监控

### 1.2 与现有端的关系

| 端 | 路由前缀 | 技术栈 | 定位 |
|---|---|---|---|
| 教师端 | `/` | Vue3 + Vite + 原生CSS | 教师教学管理 |
| 学生端 | `/` | Vue3 + Vite + 原生CSS | 学生学习 |
| **Admin端** | `/admin/**` | **Vue3 + Vite + Element Plus** | **系统管理 + AI服务** |

### 1.3 技术选型

```json
{
  "vue": "^3.4.0",
  "vue-router": "^4.2.0",
  "pinia": "^2.1.0",
  "axios": "^1.6.0",
  "element-plus": "^2.5.0"
}
```

> **说明**：Admin端采用 Element Plus 而非原生开发，因管理后台对表单/表格/弹窗等组件需求密集，Element Plus 能显著提升开发效率。其样式会通过 CSS 变量与主项目风格对齐。

---

## 二、目录结构

```
admin/                          # Admin管理端（新建）
├── public/
│   └── index.html
├── src/
│   ├── api/                   # API接口层
│   │   ├── index.js           # Axios实例封装
│   │   ├── system/             # 系统管理模块
│   │   │   ├── user.js
│   │   │   ├── role.js
│   │   │   └── menu.js
│   │   ├── ai/                # AI服务管理模块
│   │   │   ├── provider.js
│   │   │   ├── prompt.js
│   │   │   ├── binding.js
│   │   │   ├── usage.js
│   │   │   └── log.js
│   │   └── auth.js            # 认证接口
│   │
│   ├── assets/                # 静态资源
│   │   └── styles/
│   │       ├── variables.css   # CSS变量（扩展主项目）
│   │       └── index.css      # 全局样式
│   │
│   ├── components/            # 公共组件
│   │   ├── common/
│   │   │   ├── SearchFilter.vue      # 搜索筛选栏
│   │   │   ├── Pagination.vue         # 分页组件
│   │   │   ├── StatusTag.vue          # 状态标签
│   │   │   └── ConfirmDialog.vue      # 确认对话框
│   │   └── layout/
│   │       ├── Sidebar.vue            # 侧边栏
│   │       ├── Header.vue             # 顶部导航
│   │       └── MainLayout.vue         # 主布局
│   │
│   ├── layouts/               # 布局组件
│   │   ├── DefaultLayout.vue  # 左侧菜单 + 顶部布局
│   │   └── AuthLayout.vue     # 认证页布局（登录）
│   │
│   ├── router/                # 路由配置
│   │   ├── index.js
│   │   └── routes/
│   │       ├── index.js
│   │       ├── system.js
│   │       └── ai.js
│   │
│   ├── stores/                # Pinia状态管理
│   │   ├── index.js
│   │   ├── user.js
│   │   ├── permission.js
│   │   └── ai.js
│   │
│   ├── utils/                 # 工具函数
│   │   ├── storage.js
│   │   ├── format.js
│   │   └── validate.js
│   │
│   ├── views/                 # 页面
│   │   ├── auth/
│   │   │   └── Login.vue
│   │   ├── dashboard/
│   │   │   └── Dashboard.vue
│   │   ├── system/
│   │   │   ├── user/
│   │   │   │   ├── UserList.vue
│   │   │   │   └── UserDetail.vue
│   │   │   ├── role/
│   │   │   │   ├── RoleList.vue
│   │   │   │   └── RoleDetail.vue
│   │   │   └── menu/
│   │   │       └── MenuList.vue
│   │   └── ai/
│   │       ├── provider/
│   │       │   ├── ProviderList.vue
│   │       │   └── ProviderConfig.vue
│   │       ├── prompt/
│   │       │   ├── PromptList.vue
│   │       │   └── PromptEditor.vue
│   │       ├── binding/
│   │       │   ├── BindingList.vue
│   │       │   └── BindingConfig.vue
│   │       ├── monitor/
│   │       │   └── MonitorDashboard.vue
│   │       └── log/
│   │           └── LogList.vue
│   │
│   ├── App.vue
│   └── main.js
│
├── .env
├── .env.development
├── .env.production
├── vite.config.js
└── package.json
```

---

## 三、设计规范

### 3.1 视觉规范

沿用主项目 CSS 变量体系，Element Plus 主题色覆盖：

```css
/* src/assets/styles/variables.css */
:root {
  /* 主色调 - 天蓝色（覆盖Element Plus默认蓝） */
  --el-color-primary: #5D9CEC;
  --el-color-primary-light-3: #8DC3F2;
  --el-color-primary-light-5: #A8D4F5;
  --el-color-primary-light-7: #C5E5FA;
  --el-color-primary-light-8: #D9EEFB;
  --el-color-primary-light-9: #EDF6FD;
  --el-color-primary-dark-2: #4A89DC;
  
  /* 玻璃拟态（与主项目一致） */
  --glass-bg: rgba(255, 255, 255, 0.65);
  --glass-border: rgba(255, 255, 255, 0.4);
  --glass-shadow: 0 8px 32px rgba(31, 38, 135, 0.15);
  
  /* 柔和渐变背景（与主项目一致） */
  --gradient-bg: linear-gradient(135deg,
    #E8F4FD 0%,
    #F5F9FF 25%,
    #EEF6FF 50%,
    #E5F1FB 75%,
    #D4E9F7 100%);
  
  /* 圆角 */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  
  /* 文字颜色 */
  --text-primary: #2C3E50;
  --text-secondary: #596D7E;
  --text-muted: #95A5A6;
}
```

### 3.2 布局规范

```
┌────────────────────────────────────────────────────────────┐
│ Header (60px) - Logo | 面包屑 | 用户信息                    │
├──────────────┬─────────────────────────────────────────────┤
│              │                                             │
│   Sidebar    │              Main Content                   │
│   (200px)    │              (flex-1)                       │
│              │                                             │
│   菜单树     │   ┌─────────────────────────────────────┐   │
│              │   │ Page Title                           │   │
│              │   ├─────────────────────────────────────┤   │
│              │   │                                     │   │
│              │   │         Content Area                 │   │
│              │   │                                     │   │
│              │   └─────────────────────────────────────┘   │
│              │                                             │
└──────────────┴─────────────────────────────────────────────┘
```

### 3.3 组件使用规范

| 组件类型 | 使用规范 |
|---|---|
| **布局组件** | 页面使用 `DefaultLayout` 包裹 |
| **卡片** | `glass-card` class，El Card 添加 `class="glass-card"` |
| **按钮** | 主操作 `type="primary"`，次操作 `type="default"` 或 `text` |
| **表格** | 使用 El Table，设置 `stripe` |
| **表单** | 使用 El Form + El FormItem，校验规则内联 |
| **搜索栏** | 使用 `SearchFilter` 公共组件 |
| **状态标签** | 使用 `StatusTag` 组件，类型：success/warning/info/danger |
| **分页** | 使用 `Pagination` 组件 |

---

## 四、页面清单

### 4.1 认证模块

| 页面 | 路由 | 说明 |
|---|---|---|
| 登录页 | `/admin/login` | 管理员账号密码登录 |

### 4.2 首页模块

| 页面 | 路由 | 说明 |
|---|---|---|
| 仪表盘 | `/admin/dashboard` | 系统概览、AI服务统计 |

### 4.3 系统管理模块

| 页面 | 路由 | 说明 |
|---|---|---|
| 用户列表 | `/admin/system/user` | 用户CRUD、状态管理 |
| 用户详情 | `/admin/system/user/:id` | 查看/编辑用户 |
| 角色列表 | `/admin/system/role` | 角色CRUD、权限配置 |
| 角色详情 | `/admin/system/role/:id` | 查看/编辑角色及权限 |
| 菜单管理 | `/admin/system/menu` | 菜单树形配置 |

### 4.4 AI服务管理模块

| 页面 | 路由 | 说明 |
|---|---|---|
| 供应商列表 | `/admin/ai/provider` | 服务商配置列表 |
| 供应商配置 | `/admin/ai/provider/config/:id?` | 新增/编辑服务商 |
| Prompt模板 | `/admin/ai/prompt` | 模板列表及编辑 |
| 场景绑定 | `/admin/ai/binding` | 业务场景绑定配置 |
| 监控仪表盘 | `/admin/ai/monitor` | 用量统计、费用分析 |
| 调用日志 | `/admin/ai/log` | API调用日志查询 |

---

## 五、接口契约

### 5.1 通用约定

**基础URL**: `/api/admin`

**统一响应格式**:
```jsonc
{
  "code": 200,        // 状态码：200成功，4xx客户端错误，5xx服务端错误
  "message": "操作成功",
  "data": {}          // 数据体
}
```

**分页响应格式**:
```jsonc
{
  "code": 200,
  "message": "success",
  "data": {
    "list": [],       // 数据列表
    "total": 100      // 总数
  }
}
```

**错误码规范**:
| code | 说明 |
|---|---|
| 200 | 成功 |
| 400 | 请求参数错误 |
| 401 | 未登录或登录过期 |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

---

### 5.2 认证接口

#### 5.2.1 管理员登录

```
POST /api/admin/auth/login
```

**请求体**:
```json
{
  "username": "admin",
  "password": "xxx"
}
```

**响应**:
```jsonc
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "username": "admin",
      "name": "超级管理员",
      "role": "super_admin",
      "avatar": null
    }
  }
}
```

#### 5.2.2 获取当前用户

```
GET /api/admin/auth/me
```

**响应**:
```jsonc
{
  "code": 200,
  "data": {
    "id": 1,
    "username": "admin",
    "name": "超级管理员",
    "role": "super_admin"
  }
}
```

#### 5.2.3 登出

```
POST /api/admin/auth/logout
```

---

### 5.3 系统管理接口

#### 5.3.1 用户管理

**用户列表**:
```
GET /api/admin/users
```
Query: `page`, `pageSize`, `username`, `name`, `status`

**响应**:
```jsonc
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": 1,
        "username": "teacher001",
        "name": "张老师",
        "email": "zhang@example.com",
        "phone": "13800138000",
        "role": "teacher",
        "status": "active",
        "createTime": "2026-01-01T00:00:00Z"
      }
    ],
    "total": 50
  }
}
```

**创建用户**:
```
POST /api/admin/users
```
Body:
```json
{
  "username": "teacher002",
  "password": "xxx",
  "name": "李老师",
  "email": "li@example.com",
  "phone": "13800138001",
  "role": "teacher"
}
```

**更新用户**:
```
PUT /api/admin/users/:id
```

**删除用户**:
```
DELETE /api/admin/users/:id
```

**更新用户状态**:
```
PATCH /api/admin/users/:id/status
```
Body: `{ "status": "disabled" }`

#### 5.3.2 角色管理

**角色列表**:
```
GET /api/admin/roles
```

**响应**:
```jsonc
{
  "code": 200,
  "data": [
    {
      "id": 1,
      "code": "super_admin",
      "name": "超级管理员",
      "description": "拥有所有权限",
      "permissions": ["*"],
      "userCount": 1,
      "createTime": "2026-01-01T00:00:00Z"
    },
    {
      "id": 2,
      "code": "teacher",
      "name": "教师",
      "description": "教学管理权限",
      "permissions": ["user:read", "exam:manage", "homework:manage"],
      "userCount": 45,
      "createTime": "2026-01-01T00:00:00Z"
    }
  ]
}
```

**创建/更新角色**:
```
POST /api/admin/roles
PUT /api/admin/roles/:id
```

Body:
```json
{
  "code": "ai_operator",
  "name": "AI运营",
  "description": "AI服务配置权限",
  "permissions": ["ai:read", "ai:provider:manage", "ai:prompt:manage"]
}
```

#### 5.3.3 菜单管理

**菜单列表**:
```
GET /api/admin/menus
```

**响应**:
```jsonc
{
  "code": 200,
  "data": [
    {
      "id": 1,
      "name": "首页",
      "path": "/admin/dashboard",
      "icon": "Odometer",
      "parentId": null,
      "order": 1
    },
    {
      "id": 2,
      "name": "系统管理",
      "path": null,
      "icon": "Setting",
      "parentId": null,
      "order": 10,
      "children": [
        { "id": 21, "name": "用户管理", "path": "/admin/system/user", "parentId": 2 },
        { "id": 22, "name": "角色管理", "path": "/admin/system/role", "parentId": 2 }
      ]
    }
  ]
}
```

---

### 5.4 AI服务管理接口

#### 5.4.1 供应商管理

**获取供应商列表**:
```
GET /api/admin/ai/providers
```

**响应**:
```jsonc
{
  "code": 200,
  "data": [
    {
      "id": "prov_001",
      "name": "SiliconFlow",
      "code": "siliconflow",
      "baseUrl": "https://api.siliconflow.cn/v1",
      "status": "active",
      "balance": 856.50,
      "models": ["gpt-4o", "gpt-4o-mini", "deepseek-ai/DeepSeek-V2.5"],
      "selectedModel": "gpt-4o-mini",
      "createTime": "2026-01-15T00:00:00Z"
    }
  ]
}
```

**获取可用模型列表**（用户输入URL和Key后自动调用）:
```
POST /api/admin/ai/providers/fetch-models
```

Body:
```json
{
  "name": "SiliconFlow",
  "baseUrl": "https://api.siliconflow.cn/v1",
  "apiKey": "sk-xxxx"
}
```

**响应**:
```jsonc
{
  "code": 200,
  "data": {
    "models": [
      { "id": "gpt-4o", "name": "GPT-4o", "provider": "openai", "contextWindow": 128000 },
      { "id": "gpt-4o-mini", "name": "GPT-4o Mini", "provider": "openai", "contextWindow": 128000 },
      { "id": "deepseek-ai/DeepSeek-V2.5", "name": "DeepSeek V2.5", "provider": "deepseek", "contextWindow": 128000 }
    ]
  }
}
```

**测试模型调用**:
```
POST /api/admin/ai/providers/test
```

Body:
```json
{
  "baseUrl": "https://api.siliconflow.cn/v1",
  "apiKey": "sk-xxxx",
  "model": "gpt-4o-mini",
  "messages": [
    { "role": "system", "content": "你是一个有帮助的AI助手" },
    { "role": "user", "content": "你好" }
  ],
  "parameters": {
    "temperature": 0.7,
    "maxTokens": 2000,
    "topP": 1.0
  }
}
```

**响应**:
```jsonc
{
  "code": 200,
  "data": {
    "content": "你好！我是...",
    "usage": {
      "promptTokens": 50,
      "completionTokens": 100,
      "totalTokens": 150
    },
    "latency": 1200,
    "cost": 0.0003
  }
}
```

**保存供应商配置**:
```
POST /api/admin/ai/providers
PUT /api/admin/ai/providers/:id
```

Body:
```json
{
  "name": "SiliconFlow",
  "code": "siliconflow",
  "baseUrl": "https://api.siliconflow.cn/v1",
  "apiKey": "sk-xxxx",
  "selectedModel": "gpt-4o-mini",
  "parameters": {
    "temperature": 0.7,
    "maxTokens": 2000,
    "topP": 1.0
  },
  "status": "active"
}
```

**删除供应商**:
```
DELETE /api/admin/ai/providers/:id
```

**获取账户余额**:
```
GET /api/admin/ai/providers/:id/balance
```

#### 5.4.2 Prompt模板管理

**模板列表**:
```
GET /api/admin/ai/prompts
```
Query: `category`, `status`

**响应**:
```jsonc
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": "prompt_001",
        "name": "作文批改-议论文",
        "code": "essay_grading_v1",
        "category": "grading",
        "version": "1.0.0",
        "status": "published",
        "providerId": "prov_001",
        "modelId": "gpt-4o-mini",
        "stats": {
          "callCount": 15230,
          "successRate": 99.2
        },
        "createTime": "2026-01-01T00:00:00Z"
      }
    ],
    "total": 10
  }
}
```

**模板详情**:
```
GET /api/admin/ai/prompts/:id
```

**响应**:
```jsonc
{
  "code": 200,
  "data": {
    "id": "prompt_001",
    "name": "作文批改-议论文",
    "code": "essay_grading_v1",
    "category": "grading",
    "version": "1.0.0",
    "description": "用于高中议论文作文智能批改",
    
    "template": {
      "system": "你是一位资深语文教师...",
      "user": "请批改以下作文：\n标题：{{title}}\n...",
      "variables": [
        { "name": "title", "type": "string", "required": true },
        { "name": "content", "type": "string", "required": true }
      ]
    },
    
    "parameters": {
      "temperature": 0.3,
      "maxTokens": 2000,
      "topP": 0.9
    },
    
    "status": "published",
    "stats": {
      "callCount": 15230,
      "successRate": 99.2,
      "avgLatency": 1200
    }
  }
}
```

**创建/更新模板**:
```
POST /api/admin/ai/prompts
PUT /api/admin/ai/prompts/:id
```

Body:
```json
{
  "name": "作文批改-议论文",
  "code": "essay_grading_v1",
  "category": "grading",
  "description": "...",
  "template": { ... },
  "parameters": { ... }
}
```

**测试模板**:
```
POST /api/admin/ai/prompts/:id/test
```

Body:
```json
{
  "variables": {
    "title": "我的梦想",
    "wordCount": 800,
    "content": "每个人的梦想都不同..."
  }
}
```

**发布/下架模板**:
```
POST /api/admin/ai/prompts/:id/publish
POST /api/admin/ai/prompts/:id/unpublish
```

#### 5.4.3 场景绑定管理

**绑定列表**:
```
GET /api/admin/ai/bindings
```

**响应**:
```jsonc
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": "bind_001",
        "name": "智能作文批改",
        "code": "smart_essay_grading",
        "category": "grading",
        "status": "active",
        "promptId": "prompt_001",
        "promptName": "作文批改-议论文",
        "apiKeyId": "key_001",
        "usage": {
          "today": 152,
          "month": 3500,
          "monthQuota": 10000
        },
        "createTime": "2026-01-01T00:00:00Z"
      }
    ],
    "total": 5
  }
}
```

**绑定详情**:
```
GET /api/admin/ai/bindings/:id
```

**创建/更新绑定**:
```
POST /api/admin/ai/bindings
PUT /api/admin/ai/bindings/:id
```

Body:
```json
{
  "name": "智能作文批改",
  "code": "smart_essay_grading",
  "category": "grading",
  "business": {
    "type": "homework",
    "subjects": ["语文"],
    "grades": ["高一", "高二", "高三"]
  },
  "api": {
    "promptId": "prompt_001",
    "apiKeyId": "key_001"
  },
  "billing": {
    "billingType": "per_request",
    "pricePerRequest": 0.05,
    "monthlyQuota": 10000,
    "alertThreshold": 0.8
  },
  "switches": {
    "enabled": true,
    "allowStudentView": true,
    "requireTeacherReview": false
  }
}
```

**启停切换**:
```
POST /api/admin/ai/bindings/:id/toggle
```
Body: `{ "enabled": false }`

#### 5.4.4 用量统计

**用量概览**:
```
GET /api/admin/ai/usage/summary
```
Query: `startDate`, `endDate`

**响应**:
```jsonc
{
  "code": 200,
  "data": {
    "today": {
      "requests": 1520,
      "tokens": 520000,
      "cost": 25.60
    },
    "month": {
      "requests": 35000,
      "tokens": 12000000,
      "cost": 580.50
    },
    "total": {
      "requests": 150000,
      "tokens": 50000000,
      "cost": 2500.00
    }
  }
}
```

**用量趋势**:
```
GET /api/admin/ai/usage/trend
```
Query: `days` (7/30)

**响应**:
```jsonc
{
  "code": 200,
  "data": {
    "dates": ["2026-04-05", "2026-04-06", "2026-04-07", "2026-04-08", "2026-04-09", "2026-04-10", "2026-04-11"],
    "requests": [1200, 1350, 1100, 1480, 1520, 1680, 1520],
    "tokens": [400000, 450000, 380000, 500000, 520000, 580000, 520000],
    "cost": [20.00, 22.50, 19.00, 25.00, 25.60, 29.00, 25.60]
  }
}
```

**按业务分组**:
```
GET /api/admin/ai/usage/by-binding
```

**响应**:
```jsonc
{
  "code": 200,
  "data": [
    {
      "bindingId": "bind_001",
      "bindingName": "智能作文批改",
      "requests": 15000,
      "tokens": 5000000,
      "cost": 750.00,
      "ratio": "30%"
    },
    {
      "bindingId": "bind_002",
      "bindingName": "知识点推荐",
      "requests": 20000,
      "tokens": 8000000,
      "cost": 1000.00,
      "ratio": "40%"
    }
  ]
}
```

#### 5.4.5 调用日志

**日志列表**:
```
GET /api/admin/ai/logs
```
Query: `bindingId`, `status`, `startTime`, `endTime`, `page`, `pageSize`

**响应**:
```jsonc
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": "log_001",
        "requestId": "req_xxxxx",
        "bindingId": "bind_001",
        "bindingName": "智能作文批改",
        "modelId": "gpt-4o-mini",
        "status": "success",
        "latency": 1250,
        "tokens": 1270,
        "cost": 0.0003,
        "studentId": "stu_001",
        "createTime": "2026-04-11T14:30:00Z"
      }
    ],
    "total": 15000
  }
}
```

**日志详情**:
```
GET /api/admin/ai/logs/:id
```

**响应**:
```jsonc
{
  "code": 200,
  "data": {
    "id": "log_001",
    "requestId": "req_xxxxx",
    
    "request": {
      "modelId": "gpt-4o-mini",
      "promptName": "作文批改-议论文",
      "inputTokens": 850,
      "variables": {
        "title": "**",
        "content": "**"
      }
    },
    
    "response": {
      "outputTokens": 420,
      "totalTokens": 1270,
      "latency": 1250,
      "content": "总分58分...",
      "finishReason": "stop"
    },
    
    "cost": 0.0003,
    "business": {
      "studentId": "stu_001",
      "homeworkId": "hw_001"
    },
    "createTime": "2026-04-11T14:30:00Z"
  }
}
```

---

## 六、数据模型

### 6.1 用户 (User)

| 字段 | 类型 | 说明 |
|---|---|---|
| id | number | 主键 |
| username | string | 用户名，唯一 |
| password | string | 密码（加密存储） |
| name | string | 姓名 |
| email | string | 邮箱 |
| phone | string | 手机号 |
| role | string | 角色代码 |
| status | string | active/disabled |
| createTime | datetime | 创建时间 |

### 6.2 角色 (Role)

| 字段 | 类型 | 说明 |
|---|---|---|
| id | number | 主键 |
| code | string | 角色代码，唯一 |
| name | string | 角色名称 |
| description | string | 描述 |
| permissions | string[] | 权限列表 |
| userCount | number | 关联用户数 |
| createTime | datetime | 创建时间 |

### 6.3 AI供应商 (AI_Provider)

| 字段 | 类型 | 说明 |
|---|---|---|
| id | string | 主键 |
| name | string | 供应商名称 |
| code | string | 唯一标识 |
| baseUrl | string | API端点 |
| apiKey | string | API密钥（加密存储） |
| selectedModel | string | 默认模型 |
| parameters | object | 模型参数配置 |
| status | string | active/disabled |
| balance | number | 账户余额 |
| createTime | datetime | 创建时间 |
| updateTime | datetime | 更新时间 |

### 6.4 Prompt模板 (Prompt_Template)

| 字段 | 类型 | 说明 |
|---|---|---|
| id | string | 主键 |
| name | string | 模板名称 |
| code | string | 唯一编码 |
| category | string | 分类 |
| version | string | 版本号 |
| description | string | 描述 |
| template | object | Prompt模板结构 |
| parameters | object | 模型参数 |
| status | string | draft/published/archived |
| stats | object | 调用统计 |
| createTime | datetime | 创建时间 |

### 6.5 场景绑定 (Business_Binding)

| 字段 | 类型 | 说明 |
|---|---|---|
| id | string | 主键 |
| name | string | 绑定名称 |
| code | string | 唯一编码 |
| category | string | 业务分类 |
| business | object | 业务配置 |
| api | object | API配置 |
| billing | object | 计费配置 |
| switches | object | 开关配置 |
| status | string | active/disabled |
| createTime | datetime | 创建时间 |

### 6.6 调用日志 (API_Log)

| 字段 | 类型 | 说明 |
|---|---|---|
| id | string | 主键 |
| requestId | string | 请求唯一ID |
| bindingId | string | 关联绑定 |
| apiKeyId | string | 关联API密钥 |
| modelId | string | 使用的模型 |
| request | object | 请求信息 |
| response | object | 响应信息 |
| cost | number | 费用 |
| status | string | success/error/timeout |
| latency | number | 延迟(ms) |
| business | object | 业务上下文 |
| createTime | datetime | 创建时间 |

---

## 七、核心页面设计

### 7.1 供应商配置页（ProviderConfig.vue）

**交互流程**:
```
┌─────────────────────────────────────────────────────────┐
│  基础配置                                                │
│  ├─ 供应商名称: [SiliconFlow                        ]   │
│  ├─ API端点:   [https://api.siliconflow.cn/v1    ]   │
│  └─ API Key:  [sk-xxxx...xxxx                    ]   │
│                                                         │
│  [ 获取模型列表 ]  ← 输入后自动获取，也可手动点击        │
│                                                         │
│  可用模型:                                               │
│  ┌───────────────────────────────────────────────────┐  │
│  │ ● gpt-4o-mini        GPT-4o Mini        [已选择] │  │
│  │ ○ deepseek-v2.5      DeepSeek V2.5      [选择]   │  │
│  │ ○ qwen2-72b           Qwen2-72B         [选择]   │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│  模型参数:                                               │
│  ├─ Temperature: [0.7    ] ──────●──────               │
│  ├─ Max Tokens:  [2000   ]                             │
│  └─ Top P:       [1.0    ] ────●───────                │
│                                                         │
│  测试调用:                                               │
│  ┌───────────────────────────────────────────────────┐  │
│  │ System: [你是一个有帮助的助手                   ]  │
│  │ User:   [你好，请介绍一下你自己                 ]  │
│  └───────────────────────────────────────────────────┘  │
│  [ 发送测试 ]                                            │
│                                                         │
│  响应:                                                  │
│  ┌───────────────────────────────────────────────────┐  │
│  │ 你好！我是...                                      │  │
│  │ tokens: 150 | 耗时: 1.2s | 费用: $0.0003         │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│                    [ 取消 ]  [ 保存配置 ]                │
└─────────────────────────────────────────────────────────┘
```

**状态处理**:
- 获取模型中: 显示loading，按钮禁用
- 获取失败: 显示错误提示，允许重试
- 测试中: 响应区显示loading动画
- 测试失败: 显示错误信息

### 7.2 Prompt编辑器（PromptEditor.vue）

**交互设计**:
```
┌─────────────────────────────────────────────────────────┐
│  基本信息                                                │
│  ├─ 名称:     [作文批改-议论文                          ] │
│  ├─ 编码:     [essay_grading_v1                       ] │
│  ├─ 分类:     [grading ▼                              ] │
│  └─ 描述:     [用于高中议论文智能批改...              ] │
│                                                         │
│  Prompt模板                                             │
│  ┌───────────────────────────────────────────────────┐  │
│  │ System:                                            │  │
│  │ [你是一位资深语文教师，擅长批改高中议论文...]     ]  │
│  ├───────────────────────────────────────────────────┤  │
│  │ User:                                              │  │
│  │ [请批改以下作文：                                  ]  │
│  │ [标题：{{title}}                                   ]  │
│  │ [字数：{{wordCount}}                               ]  │
│  │ [内容：{{content}}                                 ]  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│  变量管理                                                │
│  ┌───────────────────────────────────────────────────┐  │
│  │ + 添加变量                                         │  │
│  │ ├─ {{title}}    string   必填   作文标题          │  │
│  │ ├─ {{wordCount}} number  必填   字数             │  │
│  │ └─ {{content}}  string  必填   作文内容          │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│  模型参数                                                │
│  ├─ Temperature: [0.3    ]                             │
│  ├─ Max Tokens:  [2000   ]                             │
│  └─ Top P:       [0.9    ]                             │
│                                                         │
│  [ 预览 ]  [ 保存草稿 ]  [ 发布 ]                       │
└─────────────────────────────────────────────────────────┘
```

### 7.3 监控仪表盘（MonitorDashboard.vue）

**布局设计**:
```
┌─────────────────────────────────────────────────────────┐
│  AI服务监控                                 时间: ▼ 今天  │
├─────────────────────────────────────────────────────────┤
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐       │
│  │ 今日调用 │ │ 今日费用 │ │ 成功率   │ │ 活跃绑定 │       │
│  │  1,520  │ │  ¥25.60 │ │  99.2%  │ │    5    │       │
│  │  ↑12%   │ │  ↑8%    │ │  ↓0.1%  │ │   ─    │       │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘       │
│                                                         │
│  用量趋势 (近7天)                                        │
│  ┌───────────────────────────────────────────────────┐  │
│  │     ___                                               │  │
│  │    /   \    ___                                      │  │
│  │   /     \  /   \      ___                            │  │
│  │  /       \/     \____/   \___                       │  │
│  │ 4/5  4/6  4/7  4/8  4/9  4/10 4/11                 │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│  ┌────────────────────┐  ┌────────────────────┐        │
│  │   业务调用分布      │  │   费用分布         │        │
│  │   ┌──────────┐     │  │   ┌──────────┐     │        │
│  │   │  饼图    │     │  │   │  饼图    │     │        │
│  │   └──────────┘     │  │   └──────────┘     │        │
│  │  作文批改 40%       │  │  作文批改 ¥750     │        │
│  │  知识点推荐 35%     │  │  知识点推荐 ¥1000  │        │
│  │  学情分析 25%       │  │  学情分析 ¥500     │        │
│  └────────────────────┘  └────────────────────┘        │
│                                                         │
│  告警记录                                                │
│  ┌───────────────────────────────────────────────────┐  │
│  │ ⚠ SiliconFlow 余额不足 ¥100                        │  │
│  │ ⚠ 智能作文批改 月配额使用达 80%                   │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

## 八、API接口清单汇总

| 模块 | 接口 | 方法 | 说明 |
|---|---|---|---|
| **认证** | `/api/admin/auth/login` | POST | 登录 |
| | `/api/admin/auth/me` | GET | 当前用户 |
| | `/api/admin/auth/logout` | POST | 登出 |
| **用户** | `/api/admin/users` | GET | 用户列表 |
| | `/api/admin/users` | POST | 创建用户 |
| | `/api/admin/users/:id` | PUT | 更新用户 |
| | `/api/admin/users/:id` | DELETE | 删除用户 |
| | `/api/admin/users/:id/status` | PATCH | 更新状态 |
| **角色** | `/api/admin/roles` | GET | 角色列表 |
| | `/api/admin/roles` | POST | 创建角色 |
| | `/api/admin/roles/:id` | PUT | 更新角色 |
| | `/api/admin/roles/:id` | DELETE | 删除角色 |
| **菜单** | `/api/admin/menus` | GET | 菜单列表 |
| | `/api/admin/menus` | POST | 创建菜单 |
| | `/api/admin/menus/:id` | PUT | 更新菜单 |
| | `/api/admin/menus/:id` | DELETE | 删除菜单 |
| **供应商** | `/api/admin/ai/providers` | GET | 供应商列表 |
| | `/api/admin/ai/providers` | POST | 创建供应商 |
| | `/api/admin/ai/providers/:id` | PUT | 更新供应商 |
| | `/api/admin/ai/providers/:id` | DELETE | 删除供应商 |
| | `/api/admin/ai/providers/fetch-models` | POST | 获取模型列表 |
| | `/api/admin/ai/providers/test` | POST | 测试调用 |
| | `/api/admin/ai/providers/:id/balance` | GET | 账户余额 |
| **Prompt** | `/api/admin/ai/prompts` | GET | 模板列表 |
| | `/api/admin/ai/prompts` | POST | 创建模板 |
| | `/api/admin/ai/prompts/:id` | GET | 模板详情 |
| | `/api/admin/ai/prompts/:id` | PUT | 更新模板 |
| | `/api/admin/ai/prompts/:id` | DELETE | 删除模板 |
| | `/api/admin/ai/prompts/:id/test` | POST | 测试模板 |
| | `/api/admin/ai/prompts/:id/publish` | POST | 发布模板 |
| **绑定** | `/api/admin/ai/bindings` | GET | 绑定列表 |
| | `/api/admin/ai/bindings` | POST | 创建绑定 |
| | `/api/admin/ai/bindings/:id` | GET | 绑定详情 |
| | `/api/admin/ai/bindings/:id` | PUT | 更新绑定 |
| | `/api/admin/ai/bindings/:id` | DELETE | 删除绑定 |
| | `/api/admin/ai/bindings/:id/toggle` | POST | 启停切换 |
| **用量** | `/api/admin/ai/usage/summary` | GET | 用量概览 |
| | `/api/admin/ai/usage/trend` | GET | 用量趋势 |
| | `/api/admin/ai/usage/by-binding` | GET | 按业务分组 |
| **日志** | `/api/admin/ai/logs` | GET | 日志列表 |
| | `/api/admin/ai/logs/:id` | GET | 日志详情 |

---

## 九、开发规范

### 9.1 前端规范

**文件命名**:
- 页面组件: PascalCase，如 `UserList.vue`
- 公共组件: PascalCase，如 `SearchFilter.vue`
- 工具函数: camelCase，如 `format.js`

**API封装**:
```javascript
// api/system/user.js
import request from '../index'

export const userList = (params) => 
  request.get('/users', { params })

export const userCreate = (data) => 
  request.post('/users', data)

export const userUpdate = (id, data) => 
  request.put(`/users/${id}`, data)

export const userDelete = (id) => 
  request.delete(`/users/${id}`)
```

### 9.2 后端规范

**分层结构**:
```
src/
├── controller/     # 控制器层
├── service/       # 业务逻辑层
├── model/         # 数据模型层
├── repository/    # 数据访问层
├── middleware/    # 中间件
├── utils/         # 工具函数
└── config/       # 配置文件
```

**Controller规范**:
```javascript
// 伪代码示例
async create(ctx) {
  const { name, baseUrl, apiKey } = ctx.request.body
  
  // 参数校验
  if (!name || !baseUrl || !apiKey) {
    ctx.status = 400
    ctx.body = { code: 400, message: '参数不完整' }
    return
  }
  
  // 业务逻辑
  const result = await this.aiService.createProvider(ctx.request.body)
  
  // 响应
  ctx.body = { code: 200, message: '创建成功', data: result }
}
```

### 9.3 Git提交规范

```
feat: 新功能
fix: 修复bug
docs: 文档更新
style: 代码格式（不影响功能）
refactor: 重构
test: 测试相关
chore: 构建/工具相关
```

---

## 十、部署说明

### 10.1 环境变量

```bash
# .env.development
VITE_API_BASE_URL=/api
VITE_APP_TITLE=智慧教学平台-管理端

# .env.production
VITE_API_BASE_URL=https://api.example.com/api
VITE_APP_TITLE=智慧教学平台-管理端
```

### 10.2 构建命令

```bash
# 开发
npm run dev

# 默认访问
# Frontend: http://localhost:5050
# Backend:  http://localhost:5051

# 仅前端单独启动
npm run dev:frontend

# 后端单独启动
cd server
npm run dev:admin

# 构建
npm run build

# 预览
npm run preview
```

---

## 附录：与主项目风格对照

| 元素 | 主项目 | Admin端 |
|---|---|---|
| 主色 | `#5D9CEC` | `--el-color-primary: #5D9CEC` |
| 背景 | 渐变 `#E8F4FD...` | 沿用 |
| 卡片 | `glass-card` class | Element Plus Card + `glass-card` |
| 布局 | 顶部导航 | 左侧菜单 + 顶部导航 |
| 状态色 | badge-success/warning/info/danger | 沿用 |
| 字体 | system font | 沿用 |

---

**文档版本**: v1.0
**创建日期**: 2026-04-11
**存放位置**: `docs/ai/admin-design.md`
