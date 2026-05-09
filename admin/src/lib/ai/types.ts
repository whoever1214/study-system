/**
 * AI Provider Type Definitions
 * Admin 端 AI 模块类型定义
 */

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
  code: string // 唯一标识 (如 'siliconflow', 'deepseek')
  type: ProviderType
  baseUrl: string // API 端点
  apiKey: string // API Key
  icon?: string // 图标 URL
  status: 'active' | 'disabled'
  createdAt: string
  updatedAt: string
}

/**
 * 模型信息
 */
export interface Model {
  id: string // 模型 ID (如 'gpt-4o', 'deepseek-chat')
  name: string // 显示名称
  provider: string // 所属 provider code
  contextWindow: number // 上下文窗口 (tokens)
  outputWindow?: number // 输出限制 (tokens)
  capabilities: ModelCapabilities
}

/**
 * 模型能力
 */
export interface ModelCapabilities {
  streaming?: boolean // 支持流式
  tools?: boolean // 支持工具调用
  vision?: boolean // 支持视觉
  thinking?: {
    // 支持思考模式
    toggleable: boolean
    budgetAdjustable: boolean
    defaultEnabled: boolean
  }
}

/**
 * 调用请求
 */
export interface ChatRequest {
  provider: string // provider code
  model: string // model id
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
  latency: number // 耗时 ms
  cost?: number // 费用
}

/**
 * 内建 Provider 配置（用于参考）
 */
export interface BuiltInProvider {
  id: string
  name: string
  type: ProviderType
  defaultBaseUrl: string
  icon?: string
  models: BuiltInModel[]
}

/**
 * 内建模型配置（用于参考）
 */
export interface BuiltInModel {
  id: string
  name: string
  contextWindow: number
  outputWindow?: number
  capabilities: ModelCapabilities
}
