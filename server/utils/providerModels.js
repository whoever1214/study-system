const providerModels = {
  siliconflow: [
    { id: 'deepseek-ai/DeepSeek-V3', name: 'DeepSeek V3' },
    { id: 'Qwen/Qwen2.5-72B-Instruct', name: 'Qwen 2.5 72B' },
  ],
  openai: [
    { id: 'gpt-4o', name: 'GPT-4o' },
    { id: 'gpt-4o-mini', name: 'GPT-4o Mini' },
  ],
  anthropic: [
    { id: 'claude-3-7-sonnet-latest', name: 'Claude 3.7 Sonnet' },
    { id: 'claude-3-5-haiku-latest', name: 'Claude 3.5 Haiku' },
  ],
  google: [
    { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash' },
    { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro' },
  ],
}

const providerTypeDefaults = {
  openai: providerModels.openai,
  'openai-compatible': providerModels.siliconflow,
  anthropic: providerModels.anthropic,
  google: providerModels.google,
}

export const getBuiltInModelsByType = (providerCode, providerType) => {
  if (providerModels[providerCode]) {
    return providerModels[providerCode]
  }
  return providerTypeDefaults[providerType] || providerModels.openai
}
