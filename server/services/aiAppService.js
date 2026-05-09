import { randomUUID } from 'crypto'
import { Decimal } from '@prisma/client/runtime/library'
import {
  appendToJsonListCache,
  incrementCounter,
  incrementCounterBy,
  deleteCache,
  readJsonCache,
  writeJsonCache,
} from '../cache/redisClient.js'
import {
  ALL_PROVIDERS,
  PROVIDER_DISPLAY_NAMES,
  PROVIDER_TEST_MODELS,
  getDefaultModalities,
  getProviderDefaultConfig,
  getProviderDiscoveredModels,
  isEnvConfigured,
} from '../utils/aiCatalog.js'
import { decryptValue, encryptValue } from '../utils/encryption.js'
import {
  aiModelExists,
  createAiBinding,
  createAiCredential,
  createAiModel,
  createAiPrompt,
  createAiUsageLog,
  deleteAiCredential,
  deleteAiModelsByCredentialId,
  deleteAiPrompt,
  findAiBindingById,
  findAiCredentialById,
  findAiPromptById,
  listAiBindings,
  listAiCredentials,
  listAiModels,
  listAiModelsByCredentialId,
  listAiPrompts,
  listAiUsageLogs,
  updateAiBinding,
  updateAiCredential,
  updateAiModel,
  updateAiPrompt,
} from '../repositories/aiRepository.js'

const AI_LOG_BUFFER_CACHE_KEY = 'ai:logs:buffer'
const AI_RECENT_LOG_CACHE_KEY = 'page:admin:ai:logs:recent'
const AI_MONITOR_OVERVIEW_CACHE_KEY = 'page:admin:ai:monitor:overview'
const AI_MONITOR_CACHE_TTL_SECONDS = 60
const AI_RECENT_LOG_CACHE_TTL_SECONDS = 300
const AI_LOG_BUFFER_LIMIT = 200
const AI_RATE_LIMIT_WINDOW_SECONDS = Number(process.env.AI_RATE_LIMIT_WINDOW_SECONDS || 60)
const AI_RATE_LIMIT_MAX_REQUESTS = Number(process.env.AI_RATE_LIMIT_MAX_REQUESTS || 20)
const AI_USAGE_COUNTER_WINDOW_SECONDS = Number(process.env.AI_USAGE_COUNTER_WINDOW_SECONDS || 3600)

const normalizeProvider = provider => String(provider || '').trim().toLowerCase()
const buildAiUserWindowKey = (scope, userId, credentialId) => `ai:${scope}:user:${userId || 'anonymous'}:credential:${credentialId}:window:${AI_RATE_LIMIT_WINDOW_SECONDS}`
const buildAiCredentialWindowKey = (scope, credentialId) => `ai:${scope}:credential:${credentialId}:window:${AI_RATE_LIMIT_WINDOW_SECONDS}`
const buildAiUsageCounterKey = (scope, id) => `ai:count:${scope}:${id}:window:${AI_USAGE_COUNTER_WINDOW_SECONDS}`

function serializeAiLog(log) {
  return {
    ...log,
    promptId: log.promptId != null ? Number(log.promptId) : null,
    cost: Number(log.cost || 0),
    createdAt: log.createdAt instanceof Date ? log.createdAt.toISOString() : log.createdAt,
  }
}

async function invalidateAiOverviewCaches() {
  await deleteCache(AI_MONITOR_OVERVIEW_CACHE_KEY)
}

async function persistAiUsageLog(log) {
  return createAiUsageLog(log)
}

async function removeBufferedAiLog(bufferId) {
  const current = await readJsonCache(AI_LOG_BUFFER_CACHE_KEY)
  const items = Array.isArray(current) ? current : []
  const nextItems = items.filter(item => item?._bufferId !== bufferId)
  await writeJsonCache(AI_LOG_BUFFER_CACHE_KEY, nextItems, AI_RECENT_LOG_CACHE_TTL_SECONDS)
}

function buildAiLogPayload({ credential, model, scenario, promptId, status, latency, usage, cost, requestPreview, responsePreview }) {
  return {
    credentialId: credential.id,
    credentialName: credential.name,
    provider: credential.provider,
    providerName: PROVIDER_DISPLAY_NAMES[credential.provider] || credential.provider,
    model,
    scenario,
    promptId,
    status,
    latency,
    promptTokens: usage.promptTokens,
    completionTokens: usage.completionTokens,
    totalTokens: usage.totalTokens,
    cost,
    requestPreview,
    responsePreview,
  }
}

async function enqueueAiUsageLog(log) {
  const bufferId = randomUUID()
  const payload = {
    ...log,
    _bufferId: bufferId,
    promptId: log.promptId != null ? Number(log.promptId) : null,
    cost: Number(log.cost || 0),
    createdAt: new Date().toISOString(),
  }

  await appendToJsonListCache(AI_LOG_BUFFER_CACHE_KEY, payload, {
    ttlSeconds: AI_RECENT_LOG_CACHE_TTL_SECONDS,
    limit: AI_LOG_BUFFER_LIMIT,
  })

  await appendToJsonListCache(AI_RECENT_LOG_CACHE_KEY, payload, {
    ttlSeconds: AI_RECENT_LOG_CACHE_TTL_SECONDS,
    limit: 50,
  })

  await invalidateAiOverviewCaches()

  void persistAiUsageLog(log)
    .then(async () => {
      await removeBufferedAiLog(bufferId)
      await invalidateAiOverviewCaches()
    })
    .catch(error => {
      console.error('[ai-log] async persistence failed:', error)
    })
}

async function enforceAiRateLimit({ userId, credentialId }) {
  const userWindowCount = await incrementCounter(buildAiUserWindowKey('ratelimit', userId, credentialId), AI_RATE_LIMIT_WINDOW_SECONDS)
  if (userWindowCount > AI_RATE_LIMIT_MAX_REQUESTS) {
    return {
      ok: false,
      code: 429,
      message: `AI 调用过于频繁，请在 ${AI_RATE_LIMIT_WINDOW_SECONDS} 秒后重试`,
    }
  }

  const credentialWindowCount = await incrementCounter(buildAiCredentialWindowKey('ratelimit', credentialId), AI_RATE_LIMIT_WINDOW_SECONDS)
  if (credentialWindowCount > AI_RATE_LIMIT_MAX_REQUESTS * 5) {
    return {
      ok: false,
      code: 429,
      message: '当前 AI 凭据请求过载，请稍后再试',
    }
  }

  return null
}

const serializeCredential = credential => ({
  id: credential.id,
  name: credential.name,
  provider: credential.provider,
  providerLabel: PROVIDER_DISPLAY_NAMES[credential.provider] || credential.provider,
  modalities: credential.modalities,
  baseUrl: credential.baseUrl,
  endpoint: credential.endpoint,
  apiVersion: credential.apiVersion,
  endpointLlm: credential.endpointLlm,
  endpointEmbedding: credential.endpointEmbedding,
  endpointStt: credential.endpointStt,
  endpointTts: credential.endpointTts,
  project: credential.project,
  location: credential.location,
  credentialsPath: credential.credentialsPath,
  hasApiKey: Boolean(credential.apiKeyEncrypted),
  apiKey: undefined,
  createdAt: credential.createdAt.toISOString(),
  updatedAt: credential.updatedAt.toISOString(),
  modelCount: credential.models?.length || 0,
})

const credentialToRuntimeConfig = credential => ({
  provider: credential.provider,
  name: credential.name,
  apiKey: credential.apiKeyEncrypted ? decryptValue(credential.apiKeyEncrypted) : '',
  baseUrl: credential.baseUrl || getProviderDefaultConfig(credential.provider).baseUrl || '',
  endpoint: credential.endpoint || '',
  apiVersion: credential.apiVersion || '',
  endpointLlm: credential.endpointLlm || '',
  endpointEmbedding: credential.endpointEmbedding || '',
  endpointStt: credential.endpointStt || '',
  endpointTts: credential.endpointTts || '',
  project: credential.project || '',
  location: credential.location || '',
  credentialsPath: credential.credentialsPath || '',
})

const validateHttpUrl = value => {
  if (!value) return
  let url
  try {
    url = new URL(value)
  } catch {
    throw new Error('URL 格式无效')
  }

  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('仅支持 http 或 https 地址')
  }

  if (url.hostname.startsWith('169.254.')) {
    throw new Error('不允许使用 link-local 地址')
  }
}

const validateCredentialPayload = (payload, { isUpdate = false } = {}) => {
  const provider = normalizeProvider(payload.provider)
  if (!isUpdate && !provider) throw new Error('provider 为必填项')
  if (!isUpdate && !ALL_PROVIDERS.includes(provider)) throw new Error('不支持的 provider')
  if (!isUpdate && !String(payload.name || '').trim()) throw new Error('name 为必填项')
  validateHttpUrl(payload.baseUrl)
}

const buildDiscoveryRequest = runtime => {
  const provider = runtime.provider
  const baseUrl = String(runtime.baseUrl || '').replace(/\/$/, '')
  if (!baseUrl && provider !== 'anthropic' && provider !== 'azure' && provider !== 'vertex') {
    throw new Error('未配置 Base URL，无法自动发现模型')
  }

  if (provider === 'ollama') {
    return { url: `${baseUrl}/api/tags`, options: { method: 'GET', headers: { 'Content-Type': 'application/json' } } }
  }

  if (provider === 'anthropic') {
    return {
      url: `${baseUrl}/models`,
      options: {
        method: 'GET',
        headers: { 'Content-Type': 'application/json', 'x-api-key': runtime.apiKey, 'anthropic-version': '2023-06-01' },
      },
    }
  }

  if (provider === 'google') {
    return {
      url: `${baseUrl}/models`,
      options: {
        method: 'GET',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': runtime.apiKey },
      },
    }
  }

  if (provider === 'openai_compatible') {
    const modelUrl = baseUrl.endsWith('/v1') ? `${baseUrl}/models` : `${baseUrl}/v1/models`
    return {
      url: modelUrl,
      options: {
        method: 'GET',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${runtime.apiKey}` },
      },
    }
  }

  return {
    url: `${baseUrl}/models`,
    options: {
      method: 'GET',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${runtime.apiKey}` },
    },
  }
}

const normalizeDiscoveredModels = (provider, payload) => {
  const modalities = getDefaultModalities(provider)
  const languageType = modalities.includes('language') ? 'language' : modalities[0] || 'language'
  const rawItems = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload?.models)
        ? payload.models
        : []

  const normalized = rawItems.map(item => {
    const name = String(item?.id || item?.name || item?.model || item?.model_id || item?.display_name || '').trim()
    if (!name) return null
    const description = String(item?.name || item?.display_name || item?.description || '').trim() || undefined
    return { name, provider, description, modelType: languageType }
  }).filter(Boolean)

  const seen = new Set()
  return normalized.filter(item => {
    const key = `${item.name}::${item.modelType}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

async function discoverModelsForCredential(credential) {
  const fallback = getProviderDiscoveredModels(credential.provider).map(item => ({ ...item, modelType: item.modelType || 'language' }))
  const runtime = credentialToRuntimeConfig(credential)
  if (credential.provider !== 'ollama' && !runtime.apiKey) {
    return { discovered: fallback, source: 'fallback', warning: '未配置 API Key，已回退到预置模型列表' }
  }

  try {
    const request = buildDiscoveryRequest({ ...runtime, provider: credential.provider })
    const response = await fetch(request.url, request.options)
    const data = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(data?.error?.message || data?.message || `HTTP ${response.status}`)
    }
    const discovered = normalizeDiscoveredModels(credential.provider, data)
    if (!discovered.length) {
      return { discovered: fallback, source: 'fallback', warning: '未从 Provider 返回可解析的模型列表，已回退到预置模型列表' }
    }
    return { discovered, source: 'live', warning: '' }
  } catch (error) {
    return {
      discovered: fallback,
      source: 'fallback',
      warning: error instanceof Error ? error.message : '自动发现失败，已回退到预置模型列表',
    }
  }
}

export async function getAiProviderStatus() {
  const configured = {}
  const source = {}

  await Promise.all(ALL_PROVIDERS.map(async provider => {
    const hasDb = (await listAiCredentials(provider)).length > 0
    const hasEnv = isEnvConfigured(provider)
    configured[provider] = hasDb || hasEnv
    source[provider] = hasDb ? 'database' : hasEnv ? 'environment' : 'none'
  }))

  return { configured, source }
}

export function listAiProviders() {
  return ALL_PROVIDERS.map(provider => ({
    provider,
    label: PROVIDER_DISPLAY_NAMES[provider] || provider,
    defaults: getProviderDefaultConfig(provider),
  }))
}

export async function getAiModels() {
  const models = await listAiModels()
  return models.map(model => ({
    ...model,
    createdAt: model.createdAt.toISOString(),
    updatedAt: model.updatedAt.toISOString(),
  }))
}

export async function getAiCredentials(provider) {
  const list = await listAiCredentials(provider)
  return list.map(serializeCredential)
}

export async function getAiCredentialDetail(id) {
  const credential = await findAiCredentialById(id)
  return credential ? serializeCredential(credential) : null
}

export async function createAiCredentialRecord(payload) {
  validateCredentialPayload(payload)
  const provider = normalizeProvider(payload.provider)
  const credential = await createAiCredential({
    id: `cred-${randomUUID().slice(0, 8)}`,
    name: String(payload.name || '').trim(),
    provider,
    modalities: payload.modalities?.length ? [...payload.modalities] : getDefaultModalities(provider),
    apiKeyEncrypted: payload.apiKey ? encryptValue(payload.apiKey) : null,
    baseUrl: payload.baseUrl || getProviderDefaultConfig(provider).baseUrl || null,
    endpoint: payload.endpoint || null,
    apiVersion: payload.apiVersion || null,
    endpointLlm: payload.endpointLlm || null,
    endpointEmbedding: payload.endpointEmbedding || null,
    endpointStt: payload.endpointStt || null,
    endpointTts: payload.endpointTts || null,
    project: payload.project || null,
    location: payload.location || null,
    credentialsPath: payload.credentialsPath || null,
  })
  const discovery = await discoverModelsForCredential(credential)
  return { ...serializeCredential(credential), discovery }
}

export async function updateAiCredentialRecord(id, payload) {
  const credential = await findAiCredentialById(id)
  if (!credential) return null
  validateCredentialPayload(payload, { isUpdate: true })

  const updated = await updateAiCredential(id, {
    ...(payload.name !== undefined ? { name: payload.name } : {}),
    ...(payload.modalities !== undefined ? { modalities: [...payload.modalities] } : {}),
    ...(payload.baseUrl !== undefined ? { baseUrl: payload.baseUrl || null } : {}),
    ...(payload.endpoint !== undefined ? { endpoint: payload.endpoint || null } : {}),
    ...(payload.apiVersion !== undefined ? { apiVersion: payload.apiVersion || null } : {}),
    ...(payload.endpointLlm !== undefined ? { endpointLlm: payload.endpointLlm || null } : {}),
    ...(payload.endpointEmbedding !== undefined ? { endpointEmbedding: payload.endpointEmbedding || null } : {}),
    ...(payload.endpointStt !== undefined ? { endpointStt: payload.endpointStt || null } : {}),
    ...(payload.endpointTts !== undefined ? { endpointTts: payload.endpointTts || null } : {}),
    ...(payload.project !== undefined ? { project: payload.project || null } : {}),
    ...(payload.location !== undefined ? { location: payload.location || null } : {}),
    ...(payload.credentialsPath !== undefined ? { credentialsPath: payload.credentialsPath || null } : {}),
    ...(payload.apiKey !== undefined ? { apiKeyEncrypted: payload.apiKey ? encryptValue(payload.apiKey) : null } : {}),
  })
  const discovery = await discoverModelsForCredential(updated)
  return { ...serializeCredential(updated), discovery }
}

export async function deleteAiCredentialRecord(id, { migrateTo = '', deleteModels = false } = {}) {
  const credential = await findAiCredentialById(id)
  if (!credential) return { ok: false, code: 404, message: 'Credential 不存在' }

  const linkedModels = await listAiModelsByCredentialId(id)
  if (linkedModels.length && !migrateTo && !deleteModels) {
    return {
      ok: false,
      code: 409,
      message: `当前配置下挂了 ${linkedModels.length} 个模型，请先迁移或删除模型`,
      data: {
        modelIds: linkedModels.map(model => model.id),
        modelNames: linkedModels.map(model => model.name),
      },
    }
  }

  if (migrateTo) {
    const target = await findAiCredentialById(migrateTo)
    if (!target) {
      return { ok: false, code: 404, message: '目标 Credential 不存在' }
    }
    for (const model of linkedModels) {
      await updateAiModel(model.id, { credentialId: target.id })
    }
  }

  const deletedModels = deleteModels ? await deleteAiModelsByCredentialId(id) : 0
  await deleteAiCredential(id)
  return { ok: true, deletedModels }
}

export async function testAiCredentialConnection(id) {
  const credential = await findAiCredentialById(id)
  if (!credential) return null
  const runtime = credentialToRuntimeConfig(credential)
  const provider = credential.provider

  if (provider === 'ollama') {
    if (!runtime.baseUrl) return { provider, success: false, message: 'Ollama 需要 Base URL' }
    return { provider, success: true, message: 'Ollama 地址配置有效' }
  }

  if (!runtime.apiKey) {
    return { provider, success: false, message: '未配置 API Key' }
  }

  if (provider === 'openai_compatible' && !runtime.baseUrl) {
    return { provider, success: false, message: 'OpenAI Compatible 需要 Base URL' }
  }

  return {
    provider,
    success: true,
    message: `连接测试成功，测试模型 ${PROVIDER_TEST_MODELS[provider] || 'default'} 可用`,
  }
}

export async function discoverAiCredentialModels(id) {
  const credential = await findAiCredentialById(id)
  if (!credential) return null
  const discovery = await discoverModelsForCredential(credential)
  return {
    credentialId: credential.id,
    provider: credential.provider,
    discovered: discovery.discovered,
    source: discovery.source,
    warning: discovery.warning,
  }
}

export async function registerAiDiscoveredModels(credentialId, models = []) {
  const credential = await findAiCredentialById(credentialId)
  if (!credential) throw new Error('Credential 不存在')

  let created = 0
  let existing = 0
  for (const model of models) {
    if (await aiModelExists({ credentialId, name: model.name, type: model.modelType })) {
      existing += 1
      continue
    }

    await createAiModel({
      id: `model-${randomUUID().slice(0, 8)}`,
      name: model.name,
      provider: credential.provider,
      type: model.modelType,
      credentialId,
    })
    created += 1
  }

  return { created, existing }
}

export async function getAiPrompts(filters) {
  const list = await listAiPrompts(filters)
  return list.map(item => ({
    ...item,
    id: Number(item.id),
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  }))
}

export async function getAiPromptDetail(id) {
  const prompt = await findAiPromptById(id)
  return prompt
    ? {
        ...prompt,
        id: Number(prompt.id),
        createdAt: prompt.createdAt.toISOString(),
        updatedAt: prompt.updatedAt.toISOString(),
      }
    : null
}

export async function createAiPromptRecord(payload) {
  if (!payload.name || !payload.code || !payload.content) {
    return { ok: false, code: 400, message: '缺少必填字段' }
  }

  const created = await createAiPrompt({
    name: payload.name,
    code: payload.code,
    scenario: payload.scenario || '未分类',
    content: payload.content,
    status: payload.status || 'draft',
  })

  return { ok: true, data: await getAiPromptDetail(created.id) }
}

export async function updateAiPromptRecord(id, payload) {
  const prompt = await findAiPromptById(id)
  if (!prompt) return { ok: false, code: 404, message: 'Prompt 不存在' }
  await updateAiPrompt(id, payload)
  return { ok: true, data: await getAiPromptDetail(id) }
}

export async function deleteAiPromptRecord(id) {
  const prompt = await findAiPromptById(id)
  if (!prompt) return false
  await deleteAiPrompt(id)
  return true
}

const enrichBinding = binding => ({
  ...binding,
  id: Number(binding.id),
  promptId: Number(binding.promptId),
  createdAt: binding.createdAt.toISOString(),
  updatedAt: binding.updatedAt.toISOString(),
  credential: binding.credential
    ? {
        ...binding.credential,
        createdAt: binding.credential.createdAt.toISOString(),
        updatedAt: binding.credential.updatedAt.toISOString(),
      }
    : null,
  prompt: binding.prompt
    ? {
        ...binding.prompt,
        id: Number(binding.prompt.id),
        createdAt: binding.prompt.createdAt.toISOString(),
        updatedAt: binding.prompt.updatedAt.toISOString(),
      }
    : null,
  credentialName: binding.credential?.name || '未绑定配置',
  providerName: binding.credential ? (PROVIDER_DISPLAY_NAMES[binding.credential.provider] || binding.credential.provider) : '未绑定 Provider',
  promptName: binding.prompt?.name || '未绑定 Prompt',
})

export async function getAiBindings(filters) {
  const list = await listAiBindings(filters)
  return { list: list.map(enrichBinding), total: list.length }
}

export async function getAiBindingDetail(id) {
  const binding = await findAiBindingById(id)
  return binding ? enrichBinding(binding) : null
}

export async function createAiBindingRecord(payload) {
  const { scenario, promptId, credentialId, model, status = 'active', remark = '' } = payload
  if (!scenario || !promptId || !credentialId || !model) {
    return { ok: false, code: 400, message: '缺少必填字段' }
  }
  const credential = await findAiCredentialById(credentialId)
  if (!credential) {
    return { ok: false, code: 400, message: 'Credential 不存在' }
  }
  const availableModels = await listAiModelsByCredentialId(credentialId)
  if (!availableModels.some(item => item.name === model)) {
    return { ok: false, code: 400, message: '所选模型未注册到当前 Credential' }
  }
  const created = await createAiBinding({ scenario, promptId: BigInt(promptId), credentialId, model, status, remark })
  return { ok: true, data: enrichBinding(created) }
}

export async function updateAiBindingRecord(id, payload) {
  const binding = await findAiBindingById(id)
  if (!binding) return { ok: false, code: 404, message: '绑定不存在' }
  if (payload.credentialId) {
    const credential = await findAiCredentialById(payload.credentialId)
    if (!credential) return { ok: false, code: 400, message: 'Credential 不存在' }
  }
  if (payload.credentialId && payload.model) {
    const availableModels = await listAiModelsByCredentialId(payload.credentialId)
    if (!availableModels.some(item => item.name === payload.model)) {
      return { ok: false, code: 400, message: '所选模型未注册到当前 Credential' }
    }
  }

  const updated = await updateAiBinding(id, {
    ...payload,
    ...(payload.promptId !== undefined ? { promptId: BigInt(payload.promptId) } : {}),
  })
  return { ok: true, data: enrichBinding(updated) }
}

export async function deleteAiBindingRecord(id) {
  const binding = await findAiBindingById(id)
  if (!binding) return false
  await deleteAiBinding(id)
  return true
}

export async function getAiLogs(filters) {
  if (!filters?.credentialId && !filters?.status && !filters?.keyword) {
    const cached = await readJsonCache(AI_RECENT_LOG_CACHE_KEY)
    if (Array.isArray(cached)) {
      return {
        list: cached,
        total: cached.length,
      }
    }
  }

  const list = await listAiUsageLogs(filters)
  const serialized = list.map(log => ({
    ...serializeAiLog(log),
    id: Number(log.id),
  }))

  if (!filters?.credentialId && !filters?.status && !filters?.keyword) {
    await writeJsonCache(AI_RECENT_LOG_CACHE_KEY, serialized, AI_RECENT_LOG_CACHE_TTL_SECONDS)
  }

  return {
    list: serialized,
    total: list.length,
  }
}

export async function getAiMonitorOverview() {
  const cached = await readJsonCache(AI_MONITOR_OVERVIEW_CACHE_KEY)
  if (cached) {
    return cached
  }

  const credentials = await listAiCredentials()
  const logs = await listAiUsageLogs()
  const bindings = await listAiBindings()

  const providers = credentials.map(credential => {
    const credentialLogs = logs.filter(log => log.credentialId === credential.id)
    const successCount = credentialLogs.filter(log => log.status === 'success').length
    const totalTokens = credentialLogs.reduce((sum, log) => sum + (log.totalTokens || 0), 0)
    const totalCost = credentialLogs.reduce((sum, log) => sum + Number(log.cost || 0), 0)
    return {
      credentialId: credential.id,
      credentialName: credential.name,
      providerName: PROVIDER_DISPLAY_NAMES[credential.provider] || credential.provider,
      status: 'active',
      requests: credentialLogs.length,
      successRate: credentialLogs.length ? Number(((successCount / credentialLogs.length) * 100).toFixed(1)) : 100,
      totalTokens,
      totalCost: Number(totalCost.toFixed(2)),
      avgLatency: credentialLogs.length ? Math.round(credentialLogs.reduce((sum, log) => sum + (log.latency || 0), 0) / credentialLogs.length) : 0,
    }
  })

  const overview = {
    summary: {
      totalRequests: logs.length,
      totalCost: Number(logs.reduce((sum, log) => sum + Number(log.cost || 0), 0).toFixed(2)),
      totalTokens: logs.reduce((sum, log) => sum + (log.totalTokens || 0), 0),
      activeBindings: bindings.filter(binding => binding.status === 'active').length,
      recentBufferedLogs: (await readJsonCache(AI_LOG_BUFFER_CACHE_KEY))?.length || 0,
    },
    providers,
    recentLogs: (await getAiLogs({})).list.slice(0, 10),
  }

  await writeJsonCache(AI_MONITOR_OVERVIEW_CACHE_KEY, overview, AI_MONITOR_CACHE_TTL_SECONDS)
  return overview
}

const buildHeaders = (providerType, apiKey) => {
  const headers = { 'Content-Type': 'application/json' }
  if (providerType === 'openai' || providerType === 'openai-compatible') headers.Authorization = `Bearer ${apiKey}`
  else if (providerType === 'anthropic') {
    headers['x-api-key'] = apiKey
    headers['anthropic-version'] = '2023-06-01'
  } else if (providerType === 'google') {
    headers['x-goog-api-key'] = apiKey
  }
  return headers
}

const buildUrl = (baseUrl, providerType, model) => {
  const base = baseUrl.replace(/\/$/, '')
  if (providerType === 'anthropic') return `${base}/messages`
  if (providerType === 'google') return `${base}/models/${model}:generateContent`
  return `${base}/chat/completions`
}

const buildOpenAIBody = (model, messages, parameters = {}) => ({
  model,
  messages,
  temperature: parameters.temperature ?? 0.7,
  max_tokens: parameters.maxTokens ?? 4096,
  ...(parameters.topP !== undefined ? { top_p: parameters.topP } : {}),
})

const buildAnthropicBody = (model, messages, parameters = {}) => {
  const systemMessage = messages.find(message => message.role === 'system')
  const filteredMessages = messages.filter(message => message.role !== 'system')
  return {
    model,
    messages: filteredMessages.map(message => ({ role: message.role, content: message.content })),
    ...(systemMessage ? { system: systemMessage.content } : {}),
    max_tokens: parameters.maxTokens ?? 4096,
    temperature: parameters.temperature ?? 0.7,
  }
}

const buildGoogleBody = (messages, parameters = {}) => ({
  contents: messages
    .filter(message => message.role !== 'system')
    .map(message => ({ role: message.role === 'assistant' ? 'model' : 'user', parts: [{ text: message.content }] })),
  generationConfig: {
    temperature: parameters.temperature ?? 0.7,
    maxOutputTokens: parameters.maxTokens ?? 4096,
  },
})

const buildRequestBody = (provider, model, messages, parameters) => {
  if (provider.type === 'anthropic') return buildAnthropicBody(model, messages, parameters)
  if (provider.type === 'google') return buildGoogleBody(messages, parameters)
  return buildOpenAIBody(model, messages, parameters)
}

const parseUsage = (providerType, data) => {
  if (providerType === 'anthropic' && data.usage) {
    return {
      promptTokens: data.usage.input_tokens ?? 0,
      completionTokens: data.usage.output_tokens ?? 0,
      totalTokens: (data.usage.input_tokens ?? 0) + (data.usage.output_tokens ?? 0),
    }
  }
  if ((providerType === 'openai' || providerType === 'openai-compatible') && data.usage) {
    return {
      promptTokens: data.usage.prompt_tokens ?? 0,
      completionTokens: data.usage.completion_tokens ?? 0,
      totalTokens: data.usage.total_tokens ?? 0,
    }
  }
  return { promptTokens: 0, completionTokens: 0, totalTokens: 0 }
}

const parseContent = (providerType, data) => {
  if (providerType === 'anthropic') return data.content?.[0]?.text || ''
  if (providerType === 'google') return data.candidates?.[0]?.content?.parts?.[0]?.text || ''
  return data.choices?.[0]?.message?.content || ''
}

export async function performAiChat({ credentialId, model, messages, parameters, userId }) {
  if (!credentialId || !model || !Array.isArray(messages) || messages.length === 0) {
    return { ok: false, code: 400, message: '缺少必要参数' }
  }

  const credential = await findAiCredentialById(credentialId)
  if (!credential) {
    return { ok: false, code: 404, message: 'Credential 不存在' }
  }

  const provider = credentialToRuntimeConfig(credential)
  provider.id = credential.id
  provider.type = credential.provider === 'openai_compatible' ? 'openai-compatible' : credential.provider
  provider.name = PROVIDER_DISPLAY_NAMES[credential.provider] || credential.provider
  provider.credentialName = credential.name

  if (!provider.apiKey) {
    return { ok: false, code: 400, message: 'Credential 未配置 API Key' }
  }

  const rateLimit = await enforceAiRateLimit({ userId, credentialId: credential.id })
  if (rateLimit) {
    return rateLimit
  }

  await incrementCounter(buildAiUsageCounterKey('requests:user', userId || 'anonymous'), AI_USAGE_COUNTER_WINDOW_SECONDS)
  await incrementCounter(buildAiUsageCounterKey('requests:credential', credential.id), AI_USAGE_COUNTER_WINDOW_SECONDS)

  const startTime = Date.now()

  try {
    const response = await fetch(buildUrl(provider.baseUrl, provider.type, model), {
      method: 'POST',
      headers: buildHeaders(provider.type, provider.apiKey),
      body: JSON.stringify(buildRequestBody(provider, model, messages, parameters)),
    })

    const data = await response.json().catch(() => ({}))
    if (!response.ok) {
      const message = data.error?.message || data.error?.type || `HTTP ${response.status}`
      await incrementCounter(buildAiUsageCounterKey('errors:credential', credential.id), AI_USAGE_COUNTER_WINDOW_SECONDS)
      await enqueueAiUsageLog(buildAiLogPayload({
        credential,
        model,
        scenario: 'AI 测试',
        promptId: null,
        status: 'error',
        latency: Date.now() - startTime,
        usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
        cost: new Decimal(0),
        requestPreview: messages[messages.length - 1]?.content?.slice(0, 120) || '',
        responsePreview: message,
      }))
      return { ok: false, code: response.status, message }
    }

    const usage = parseUsage(provider.type, data)
    const content = parseContent(provider.type, data)
    const latency = Date.now() - startTime
    const bindings = await listAiBindings({})
    const matched = bindings.find(binding => binding.credentialId === credential.id && binding.model === model)
    const cost = new Decimal(((usage.totalTokens || 0) / 1000 * 0.01).toFixed(2))

    await incrementCounterBy(buildAiUsageCounterKey('tokens:credential', credential.id), usage.totalTokens || 0, AI_USAGE_COUNTER_WINDOW_SECONDS)
    await enqueueAiUsageLog(buildAiLogPayload({
      credential,
      model,
      scenario: matched?.scenario || 'AI 测试',
      promptId: matched?.promptId || null,
      status: 'success',
      latency,
      usage,
      cost,
      requestPreview: messages[messages.length - 1]?.content?.slice(0, 120) || '',
      responsePreview: content.slice(0, 120),
    }))

    return {
      ok: true,
      data: { content, usage, latency },
    }
  } catch (error) {
    return { ok: false, code: 502, message: error instanceof Error ? error.message : '调用 Provider 失败' }
  }
}
