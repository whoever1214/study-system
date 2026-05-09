# Admin 端 AI Provider API 设计文档

> 版本: v1.1.0
> 更新日期: 2026-04-28
> 参考来源: OpenMAIC 项目模型 API 接入方案

> **现状说明（重要）**：本文档前半部分保留了早期 AI Provider 方案设计，但当前仓库真实实现已经演进为“Admin 前端调用本项目后端，再由后端统一处理凭据、模型发现、日志、限流与 AI 测试调用”的模式。也就是说：
>
> - 运行时主实体不再是早期文档中的 `provider`，而是 `credential / model / prompt / binding / usageLog`
> - 当前后端真实路由以 `server/admin-server.js` 中挂载的这些路径为准：
>   - `/api/admin/ai/credentials`
>   - `/api/admin/ai/prompts`
>   - `/api/admin/ai/bindings`
>   - `/api/admin/ai/monitor`
>   - `/api/admin/ai/logs`
>   - `/api/admin/ai/chat`
> - AI Key 不再建议前端直连 Provider API 暴露，而是尽量通过本项目后端转发 / 测试，以便统一加密、审计、限流与日志

> 因此阅读本文件时，请将其视为“设计演进记录 + 部分仍有效的前端能力设计”，而不要把其中的 `providers.js`、前端直连调用等旧方案视为当前真实实现。

## 一、架构设计

### 1.1 设计原则

1. **当前推荐形态是后端统一代理 AI 测试调用**：避免前端直接暴露 API Key
2. **Server 不仅做 CRUD + 存储**：还承担模型发现、日志落库、限流、监控聚合等职责
3. **TypeScript 类型化**：前端使用完整的 TypeScript 类型定义
4. **Provider 注册表**：内置主流 Provider 配置，支持 OpenAI 兼容格式

### 1.2 整体架构

```
┌─────────────────────────────────────────────────────────────────┐
│                        Admin 前端 (Vue3)                         │
├─────────────────────────────────────────────────────────────────┤
│  views/ai/                    │  lib/ai/                        │
│  ├── provider/               │  ├── types.ts      ← 类型定义   │
│  │   ├── ProviderList.vue    │  ├── providers.ts  ← Provider注册表│
│  │   └── ProviderForm.vue    │  ├── api.ts        ← 统一调用层  │
│  └── chat/                   │  └── utils.ts      ← 工具函数    │
│      └── ChatView.vue        │                                   │
│                              │  api/ai/                          │
│                              │  └── provider.js  ← Provider CRUD │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
                     ┌──────────────────────┐
                     │   AI Provider APIs   │
                     │  (OpenAI, DeepSeek,  │
                     │   Kimi, GLM, ...)    │
                     └──────────────────────┘
```

---

## 二、目录结构

```
admin/src/
├── lib/                          # 前端 AI 能力层
│   └── ai/
│       ├── types.ts              # 类型定义
│       ├── providers.ts          # Provider 注册表（内建）
│       ├── api.ts                # 统一 API 调用层
│       └── utils.ts              # 工具函数
│
├── api/                          # API 请求层
│   ├── axios.js                  # Axios 实例配置
│   └── ai/
│       └── provider.js           # Provider CRUD（调用后端）
│
├── views/ai/                     # AI 管理页面
│   ├── provider/
│   │   ├── ProviderList.vue     # Provider 列表
│   │   └── ProviderForm.vue     # 新增/编辑 Provider
│   └── chat/
│       └── ChatView.vue          # 聊天测试页面
│
└── stores/                      # 状态管理
    └── ai.js                     # AI Store (Provider 配置缓存)

server/
├── routes/ai/
│   ├── providers.js              # Provider CRUD 路由
│   └── bindings.js               # 绑定管理路由
├── data/                         # 数据存储（生产替换为 DB）
│   └── providers.js              # Provider 数据
└── index.js                      # Server 入口
```

---

## 三、类型定义

文件: `admin/src/lib/ai/types.ts`

```typescript
/**
 * Provider API 类型
 */
export type ProviderType = 'openai' | 'anthropic' | 'google' | 'openai-compatible'

/**
 * Provider 配置（存储到后端）
 */
export interface Provider {
  id: string
  name: string
  code: string                    // 唯一标识 (如 'siliconflow', 'deepseek')
  type: ProviderType
  baseUrl: string                 // API 端点
  apiKey: string                  // API Key
  icon?: string                   // 图标 URL
  status: 'active' | 'disabled'
  createdAt: string
  updatedAt: string
}

/**
 * 模型信息
 */
export interface Model {
  id: string                      // 模型 ID (如 'gpt-4o', 'deepseek-chat')
  name: string                   // 显示名称
  provider: string                // 所属 provider code
  contextWindow: number           // 上下文窗口 (tokens)
  outputWindow?: number           // 输出限制 (tokens)
  capabilities: ModelCapabilities
}

/**
 * 模型能力
 */
export interface ModelCapabilities {
  streaming?: boolean             // 支持流式
  tools?: boolean                // 支持工具调用
  vision?: boolean                // 支持视觉
  thinking?: {                    // 支持思考模式
    toggleable: boolean
    budgetAdjustable: boolean
    defaultEnabled: boolean
  }
}

/**
 * 调用请求
 */
export interface ChatRequest {
  provider: string                // provider code
  model: string                  // model id
  messages: ChatMessage[]
  parameters?: {
    temperature?: number
    maxTokens?: number
    topP?: number
    thinkingEnabled?: boolean
    thinkingBudget?: number
  }
  stream?: boolean
}

/**
 * 聊天消息
 */
export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

/**
 * 调用响应
 */
export interface ChatResponse {
  content: string
  usage: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
  latency: number                // 耗时 ms
  cost?: number                  // 费用
}
```

---

## 四、Provider 注册表

文件: `admin/src/lib/ai/providers.ts`

### 4.1 内建 Provider 列表

| Provider ID | 名称 | 类型 | Base URL |
|-------------|------|------|----------|
| `openai` | OpenAI | openai | https://api.openai.com/v1 |
| `anthropic` | Claude | anthropic | https://api.anthropic.com/v1 |
| `google` | Gemini | google | https://generativelanguage.googleapis.com/v1beta |
| `deepseek` | DeepSeek | openai-compatible | https://api.deepseek.com/v1 |
| `kimi` | Kimi | openai-compatible | https://api.moonshot.cn/v1 |
| `siliconflow` | 硅基流动 | openai-compatible | https://api.siliconflow.cn/v1 |
| `qwen` | Qwen | openai-compatible | https://dashscope.aliyuncs.com/compatible-mode/v1 |
| `glm` | GLM | openai-compatible | https://open.bigmodel.cn/api/paas/v4 |
| `minimax` | MiniMax | anthropic | https://api.minimaxi.com/anthropic/v1 |

### 4.2 Provider 类型说明

- **openai**: 原生 OpenAI API，Authorization: Bearer
- **anthropic**: Anthropic Claude API，x-api-key header
- **google**: Google Gemini API，x-goog-api-key header
- **openai-compatible**: OpenAI 兼容格式（如 DeepSeek、Kimi、GLM 等）

### 4.3 工具函数

```typescript
// 获取所有内建 Provider
export function getBuiltInProviders(): BuiltInProvider[]

// 获取 Provider
export function getBuiltInProvider(id: string): BuiltInProvider | undefined

// 获取 Provider 的所有模型
export function getBuiltInModels(providerId: string): BuiltInModel[]

// 获取模型信息
export function getBuiltInModel(providerId: string, modelId: string): BuiltInModel | undefined

// 解析 model string (provider:modelId)
export function parseModelString(modelString: string): { providerId: string; modelId: string }

// 构建 model string
export function buildModelString(providerId: string, modelId: string): string
```

---

## 五、统一 API 调用层

文件: `admin/src/lib/ai/api.ts`

### 5.1 核心函数

#### chat() - 发送聊天请求

```typescript
async function chat(
  request: ChatRequest,
  providerConfig: { baseUrl: string; apiKey: string; type: string }
): Promise<ChatResponse>
```

**参数**:
- `request`: 聊天请求，包含 provider, model, messages, parameters
- `providerConfig`: Provider 配置，包含 baseUrl, apiKey, type

**返回**: ChatResponse，包含 content, usage, latency

**示例**:
```typescript
import { chat } from '@/lib/ai/api'

const response = await chat(
  {
    provider: 'siliconflow',
    model: 'deepseek-ai/DeepSeek-V3',
    messages: [
      { role: 'user', content: 'Hello' }
    ],
    parameters: {
      temperature: 0.7,
      maxTokens: 2000
    }
  },
  {
    baseUrl: 'https://api.siliconflow.cn/v1',
    apiKey: 'sk-xxx',
    type: 'openai-compatible'
  }
)

console.log(response.content)
console.log(response.usage)
```

#### streamChat() - 流式聊天

```typescript
async function* streamChat(
  request: ChatRequest,
  providerConfig: { baseUrl: string; apiKey: string; type: string }
): AsyncGenerator<string, void, unknown>
```

**示例**:
```typescript
for await (const chunk of streamChat(request, config)) {
  console.log(chunk) // 逐字输出
}
```

### 5.2 错误处理

```typescript
class AIError extends Error {
  constructor(
    public status: number,
    public message: string,
    public provider?: string,
    public model?: string
  )
}

// 常见错误信息解析
function parseErrorMessage(error: unknown): string
// 返回: 'API Key 无效或已过期' | '请求频率超限' | '网络错误' 等
```

### 5.3 Provider API 端点差异

| Provider 类型 | Chat Completions URL | 请求头 |
|---------------|---------------------|--------|
| OpenAI | `{baseUrl}/chat/completions` | Authorization: Bearer |
| OpenAI-Compatible | `{baseUrl}/chat/completions` | Authorization: Bearer |
| Anthropic | `{baseUrl}/messages` | x-api-key + anthropic-version |
| Google | `{baseUrl}/models/{model}:generateContent` | x-goog-api-key |

---

## 六、Server API 规范

### 6.1 Provider CRUD

#### GET /api/admin/ai/providers
获取所有 Provider 列表

**响应**:
```json
{
  "code": 200,
  "data": [
    {
      "id": "1",
      "name": "硅基流动",
      "code": "siliconflow",
      "type": "openai-compatible",
      "baseUrl": "https://api.siliconflow.cn/v1",
      "apiKey": "****xxxx",
      "status": "active",
      "createdAt": "2026-04-12T00:00:00Z"
    }
  ]
}
```

#### POST /api/admin/ai/providers
创建 Provider

**请求**:
```json
{
  "name": "硅基流动",
  "code": "siliconflow",
  "type": "openai-compatible",
  "baseUrl": "https://api.siliconflow.cn/v1",
  "apiKey": "sk-xxx",
  "status": "active"
}
```

#### PUT /api/admin/ai/providers/:id
更新 Provider

#### DELETE /api/admin/ai/providers/:id
删除 Provider

### 6.2 路由文件

- `server/routes/ai/providers.js` - Provider CRUD
- `server/routes/ai/bindings.js` - 绑定管理

---

## 七、前端页面

### 7.1 ProviderList.vue
Provider 列表页面，展示所有已配置的 Provider

### 7.2 ProviderForm.vue
新增/编辑 Provider 表单，包含：
- 基础信息（名称、Code、类型）
- API 配置（Base URL、API Key）
- 状态管理

### 7.3 ChatView.vue
聊天测试页面，可：
- 选择 Provider 和模型
- 发送测试消息
- 查看响应内容和 token 消耗

---

## 八、实施顺序

### Phase 1: 基础结构
- [x] 清理旧代码
- [x] 创建 `lib/ai/types.ts`
- [x] 创建 `lib/ai/providers.ts`
- [x] 重建 `admin/src/api/axios.js`
- [x] 重建 Server Provider CRUD

### Phase 2: 核心调用
- [x] 创建 `lib/ai/api.ts`
- [x] 创建 `lib/ai/utils.ts`
- [x] 创建 `admin/src/views/ai/provider/ProviderForm.vue`

### Phase 3: 完整页面
- [x] 创建 `ProviderList.vue`
- [x] 创建 `ChatView.vue`

### Phase 4: 增强功能
- [ ] 流式输出支持（已实现于 api.ts）
- [ ] thinking/reasoning 支持
- [ ] 使用量统计

---

## 九、依赖安装

前端无需额外依赖（使用原生 fetch）。

如后续需要 AI SDK 支持：
```bash
npm install ai @ai-sdk/openai @ai-sdk/anthropic @ai-sdk/google
```

---

## 十、注意事项

1. **API Key 安全**: 当前真实实现已把凭据存储、加密、日志、限流等能力放到后端；生产环境不要退回到前端直连 Provider API 的旧方案。

2. **CORS 问题**: 部分 Provider 可能不支持浏览器直接调用，需要在 Provider 端配置 CORS 或使用代理。

3. **内建模型 vs 用户配置**: `providers.ts` 中的内建模型仅供参考，实际使用的模型由用户在 ProviderForm 中配置。

4. **Provider Code 唯一性**: Provider Code 是系统内唯一标识，用于代码引用，不可重复。
