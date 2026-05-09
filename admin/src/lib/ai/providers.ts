import type { ProviderType, ModelCapabilities } from './types'

export interface BuiltInProvider {
  id: string
  name: string
  type: ProviderType
  defaultBaseUrl: string
  icon?: string
  models: BuiltInModel[]
}

export interface BuiltInModel {
  id: string
  name: string
  contextWindow: number
  outputWindow?: number
  capabilities: ModelCapabilities
}

const STREAMING = { streaming: true } as const
const TOOLS = { tools: true } as const
const VISION = { vision: true } as const

export const PROVIDERS: Record<string, BuiltInProvider> = {
  openai: {
    id: 'openai',
    name: 'OpenAI',
    type: 'openai',
    defaultBaseUrl: 'https://api.openai.com/v1',
    icon: '/icons/openai.svg',
    models: [
      { id: 'gpt-4o', name: 'GPT-4o', contextWindow: 128000, outputWindow: 4096, capabilities: { ...STREAMING, ...TOOLS, ...VISION } },
      { id: 'gpt-4o-mini', name: 'GPT-4o Mini', contextWindow: 128000, outputWindow: 4096, capabilities: { ...STREAMING, ...TOOLS, ...VISION } },
      { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', contextWindow: 128000, outputWindow: 4096, capabilities: { ...STREAMING, ...TOOLS, ...VISION } },
      { id: 'gpt-4', name: 'GPT-4', contextWindow: 8192, outputWindow: 4096, capabilities: { ...STREAMING, ...TOOLS, ...VISION } },
      { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', contextWindow: 16385, outputWindow: 4096, capabilities: { ...STREAMING, ...TOOLS } },
    ],
  },

  anthropic: {
    id: 'anthropic',
    name: 'Claude',
    type: 'anthropic',
    defaultBaseUrl: 'https://api.anthropic.com/v1',
    icon: '/icons/claude.svg',
    models: [
      { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet', contextWindow: 200000, outputWindow: 8192, capabilities: { ...STREAMING, ...TOOLS, ...VISION } },
      { id: 'claude-3-5-haiku-20241022', name: 'Claude 3.5 Haiku', contextWindow: 200000, outputWindow: 8192, capabilities: { ...STREAMING, ...TOOLS, ...VISION } },
      { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus', contextWindow: 200000, outputWindow: 4096, capabilities: { ...STREAMING, ...TOOLS, ...VISION } },
      { id: 'claude-3-sonnet-20240229', name: 'Claude 3 Sonnet', contextWindow: 200000, outputWindow: 4096, capabilities: { ...STREAMING, ...TOOLS, ...VISION } },
      { id: 'claude-3-haiku-20240307', name: 'Claude 3 Haiku', contextWindow: 200000, outputWindow: 4096, capabilities: { ...STREAMING, ...TOOLS, ...VISION } },
    ],
  },

  google: {
    id: 'google',
    name: 'Gemini',
    type: 'google',
    defaultBaseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    icon: '/icons/gemini.svg',
    models: [
      { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', contextWindow: 1048576, outputWindow: 8192, capabilities: { ...STREAMING, ...TOOLS, ...VISION } },
      { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', contextWindow: 1048576, outputWindow: 8192, capabilities: { ...STREAMING, ...TOOLS, ...VISION } },
      { id: 'gemini-1.5-pro-exp-0801', name: 'Gemini 1.5 Pro (Experimental)', contextWindow: 1048576, outputWindow: 8192, capabilities: { ...STREAMING, ...TOOLS, ...VISION } },
    ],
  },

  deepseek: {
    id: 'deepseek',
    name: 'DeepSeek',
    type: 'openai-compatible',
    defaultBaseUrl: 'https://api.deepseek.com/v1',
    icon: '/icons/deepseek.svg',
    models: [
      { id: 'deepseek-chat', name: 'DeepSeek Chat', contextWindow: 128000, outputWindow: 4096, capabilities: { ...STREAMING, ...TOOLS } },
      { id: 'deepseek-coder', name: 'DeepSeek Coder', contextWindow: 128000, outputWindow: 4096, capabilities: { ...STREAMING, ...TOOLS } },
    ],
  },

  kimi: {
    id: 'kimi',
    name: 'Kimi',
    type: 'openai-compatible',
    defaultBaseUrl: 'https://api.moonshot.cn/v1',
    icon: '/icons/kimi.png',
    models: [
      { id: 'moonshot-v1-128k', name: 'Moonshot V1 128K', contextWindow: 128000, outputWindow: 4096, capabilities: { ...STREAMING, ...TOOLS } },
      { id: 'moonshot-v1-32k', name: 'Moonshot V1 32K', contextWindow: 32000, outputWindow: 4096, capabilities: { ...STREAMING, ...TOOLS } },
      { id: 'moonshot-v1-8k', name: 'Moonshot V1 8K', contextWindow: 8000, outputWindow: 4096, capabilities: { ...STREAMING, ...TOOLS } },
    ],
  },

  siliconflow: {
    id: 'siliconflow',
    name: '硅基流动',
    type: 'openai-compatible',
    defaultBaseUrl: 'https://api.siliconflow.cn/v1',
    icon: '/icons/siliconflow.svg',
    models: [
      { id: 'deepseek-ai/DeepSeek-V3', name: 'DeepSeek V3', contextWindow: 128000, outputWindow: 8192, capabilities: { ...STREAMING, ...TOOLS } },
      { id: 'deepseek-ai/DeepSeek-R1', name: 'DeepSeek R1', contextWindow: 128000, outputWindow: 8192, capabilities: { ...STREAMING, ...TOOLS } },
      { id: 'Qwen/Qwen2.5-72B-Instruct', name: 'Qwen2.5 72B', contextWindow: 128000, outputWindow: 8192, capabilities: { ...STREAMING, ...TOOLS } },
      { id: 'Qwen/Qwen2.5-7B-Instruct', name: 'Qwen2.5 7B', contextWindow: 128000, outputWindow: 8192, capabilities: { ...STREAMING, ...TOOLS } },
      { id: 'THUDM/GLM-4-9B-Chat', name: 'GLM-4 9B', contextWindow: 128000, outputWindow: 4096, capabilities: { ...STREAMING, ...TOOLS } },
    ],
  },

  qwen: {
    id: 'qwen',
    name: 'Qwen',
    type: 'openai-compatible',
    defaultBaseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    icon: '/icons/qwen.svg',
    models: [
      { id: 'qwen2.5-72b-instruct', name: 'Qwen2.5 72B', contextWindow: 262144, outputWindow: 65536, capabilities: { ...STREAMING, ...TOOLS, ...VISION } },
      { id: 'qwen2.5-7b-instruct', name: 'Qwen2.5 7B', contextWindow: 262144, outputWindow: 65536, capabilities: { ...STREAMING, ...TOOLS, ...VISION } },
      { id: 'qwen-plus', name: 'Qwen Plus', contextWindow: 131072, outputWindow: 8192, capabilities: { ...STREAMING, ...TOOLS, ...VISION } },
    ],
  },

  glm: {
    id: 'glm',
    name: 'GLM',
    type: 'openai-compatible',
    defaultBaseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    icon: '/icons/glm.svg',
    models: [
      { id: 'glm-4', name: 'GLM-4', contextWindow: 128000, outputWindow: 4096, capabilities: { ...STREAMING, ...TOOLS } },
      { id: 'glm-4v', name: 'GLM-4V', contextWindow: 128000, outputWindow: 4096, capabilities: { ...STREAMING, ...TOOLS, ...VISION } },
      { id: 'glm-3-turbo', name: 'GLM-3 Turbo', contextWindow: 128000, outputWindow: 4096, capabilities: { ...STREAMING, ...TOOLS } },
    ],
  },

  minimax: {
    id: 'minimax',
    name: 'MiniMax',
    type: 'anthropic',
    defaultBaseUrl: 'https://api.minimaxi.com/anthropic/v1',
    icon: '/icons/minimax.svg',
    models: [
      { id: 'MiniMax-M2.7', name: 'MiniMax M2.7', contextWindow: 204800, outputWindow: 8192, capabilities: { ...STREAMING, ...TOOLS } },
      { id: 'MiniMax-M2', name: 'MiniMax M2', contextWindow: 204800, outputWindow: 8192, capabilities: { ...STREAMING, ...TOOLS } },
    ],
  },
}

export function getBuiltInProviders(): BuiltInProvider[] {
  return Object.values(PROVIDERS)
}

export function getBuiltInProvider(id: string): BuiltInProvider | undefined {
  return PROVIDERS[id]
}

export function getBuiltInModels(providerId: string): BuiltInModel[] {
  return PROVIDERS[providerId]?.models || []
}

export function getBuiltInModel(providerId: string, modelId: string): BuiltInModel | undefined {
  return PROVIDERS[providerId]?.models.find(m => m.id === modelId)
}

export function parseModelString(modelString: string): { providerId: string; modelId: string } {
  const colonIndex = modelString.indexOf(':')
  if (colonIndex > 0) {
    return { providerId: modelString.slice(0, colonIndex), modelId: modelString.slice(colonIndex + 1) }
  }
  return { providerId: 'openai', modelId: modelString }
}

export function buildModelString(providerId: string, modelId: string): string {
  return `${providerId}:${modelId}`
}
