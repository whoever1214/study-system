import type { ChatRequest, ChatResponse, ChatMessage, ProviderType } from './types'

export class AIError extends Error {
  constructor(
    public status: number,
    public message: string,
    public provider?: string,
    public model?: string
  ) {
    super(message)
    this.name = 'AIError'
  }
}

const buildHeaders = (providerType: ProviderType, apiKey: string): Record<string, string> => {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (providerType === 'openai' || providerType === 'openai-compatible') {
    headers['Authorization'] = `Bearer ${apiKey}`
  } else if (providerType === 'anthropic') {
    headers['x-api-key'] = apiKey
    headers['anthropic-version'] = '2023-06-01'
  } else if (providerType === 'google') {
    headers['x-goog-api-key'] = apiKey
  }
  return headers
}

const buildOpenAIBody = (
  model: string,
  messages: ChatMessage[],
  parameters?: ChatRequest['parameters'],
  stream?: boolean
) => ({
  model,
  messages,
  temperature: parameters?.temperature ?? 0.7,
  max_tokens: parameters?.maxTokens ?? 4096,
  ...(parameters?.topP !== undefined && { top_p: parameters.topP }),
  ...(stream !== undefined && { stream }),
})

const buildAnthropicBody = (
  model: string,
  messages: ChatMessage[],
  parameters?: ChatRequest['parameters'],
  stream?: boolean
) => {
  const systemMsg = messages.find(m => m.role === 'system')
  const filteredMessages = messages.filter(m => m.role !== 'system')
  return {
    model,
    messages: filteredMessages.map(m => ({ role: m.role, content: m.content })),
    ...(systemMsg && { system: systemMsg.content }),
    max_tokens: parameters?.maxTokens ?? 4096,
    temperature: parameters?.temperature ?? 0.7,
    ...(stream !== undefined && { stream }),
  }
}

const buildGoogleBody = (
  model: string,
  messages: ChatMessage[],
  parameters?: ChatRequest['parameters']
) => ({
  contents: messages
    .filter(m => m.role !== 'system')
    .map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    })),
  generationConfig: {
    temperature: parameters?.temperature ?? 0.7,
    maxOutputTokens: parameters?.maxTokens ?? 4096,
  },
})

const buildUrl = (baseUrl: string, providerType: ProviderType, model: string): string => {
  const base = baseUrl.replace(/\/$/, '')
  if (providerType === 'anthropic') {
    return `${base}/messages`
  }
  if (providerType === 'google') {
    return `${base}/models/${model}:generateContent`
  }
  return `${base}/chat/completions`
}

const parseOpenAIResponse = (data: any): { content: string; usage?: ChatResponse['usage'] } => ({
  content: data.choices?.[0]?.message?.content || '',
  usage: data.usage
    ? { promptTokens: data.usage.prompt_tokens, completionTokens: data.usage.completion_tokens, totalTokens: data.usage.total_tokens }
    : undefined,
})

const parseAnthropicResponse = (data: any): { content: string; usage?: ChatResponse['usage'] } => ({
  content: data.content?.[0]?.text || '',
  usage: data.usage
    ? { promptTokens: data.usage.input_tokens, completionTokens: data.usage.output_tokens, totalTokens: data.usage.input_tokens + data.usage.output_tokens }
    : undefined,
})

const parseGoogleResponse = (data: any): { content: string; usage?: ChatResponse['usage'] } => ({
  content: data.candidates?.[0]?.content?.parts?.[0]?.text || '',
  usage: undefined,
})

export async function chat(
  request: ChatRequest,
  providerConfig: { baseUrl: string; apiKey: string; type: ProviderType }
): Promise<ChatResponse> {
  const { model, messages, parameters, stream } = request
  const { baseUrl, apiKey, type } = providerConfig
  const startTime = Date.now()

  const url = buildUrl(baseUrl, type, model)
  const headers = buildHeaders(type, apiKey)

  let body: any
  if (type === 'anthropic') {
    body = buildAnthropicBody(model, messages, parameters, stream)
  } else if (type === 'google') {
    body = buildGoogleBody(model, messages, parameters)
  } else {
    body = buildOpenAIBody(model, messages, parameters, stream)
  }

  const response = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    const msg = errorData.error?.message || errorData.error?.type || `HTTP ${response.status}`
    throw new AIError(response.status, msg, type, model)
  }

  const data = await response.json()
  const { content, usage } = type === 'anthropic'
    ? parseAnthropicResponse(data)
    : type === 'google'
      ? parseGoogleResponse(data)
      : parseOpenAIResponse(data)

  return {
    content,
    usage: usage || { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
    latency: Date.now() - startTime,
  }
}

export async function* streamChat(
  request: ChatRequest,
  providerConfig: { baseUrl: string; apiKey: string; type: ProviderType }
): AsyncGenerator<string, void, unknown> {
  const { model, messages, parameters } = request
  const { baseUrl, apiKey, type } = providerConfig

  const url = buildUrl(baseUrl, type, model)
  const headers = buildHeaders(type, apiKey)

  let body: any
  if (type === 'anthropic') {
    body = buildAnthropicBody(model, messages, parameters, true)
  } else if (type === 'google') {
    throw new Error('Google streaming not supported')
  } else {
    body = buildOpenAIBody(model, messages, parameters, true)
  }

  const response = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) })
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    const msg = errorData.error?.message || `HTTP ${response.status}`
    throw new AIError(response.status, msg, type, model)
  }

  const reader = response.body?.getReader()
  if (!reader) throw new Error('No response body')

  const decoder = new TextDecoder()
  let buffer = ''

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6)
          if (data === '[DONE]') return
          try {
            const json = JSON.parse(data)
            let text: string | null = null
            if (type === 'anthropic') {
              if (json.type === 'content_block_delta') text = json.delta?.text
            } else {
              text = json.choices?.[0]?.delta?.content
            }
            if (text) yield text
          } catch {}
        }
      }
    }
  } finally {
    reader.releaseLock()
  }
}

export function parseErrorMessage(error: unknown): string {
  if (error instanceof AIError) {
    if (error.status === 401) return 'API Key 无效或已过期'
    if (error.status === 403) return '没有权限访问该资源'
    if (error.status === 404) return '模型不存在或 API 端点错误'
    if (error.status === 429) return '请求频率超限，请稍后再试'
    if (error.status >= 500) return 'Provider 服务器错误'
    return error.message
  }
  if (error instanceof TypeError && error.message.includes('fetch')) return '网络错误，请检查网络连接'
  return error instanceof Error ? error.message : '未知错误'
}
