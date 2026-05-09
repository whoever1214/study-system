import { Router } from 'express'
import { authMiddleware } from '../../utils/jwt.js'
import {
  ALL_PROVIDERS,
  PROVIDER_DISPLAY_NAMES,
  PROVIDER_TEST_MODELS,
  getProviderDefaultConfig,
} from '../../utils/aiCatalog.js'
import {
  createAiCredentialRecord,
  deleteAiCredentialRecord,
  discoverAiCredentialModels,
  getAiCredentialDetail,
  getAiCredentials,
  getAiModels,
  getAiProviderStatus,
  listAiProviders,
  registerAiDiscoveredModels,
  testAiCredentialConnection,
  updateAiCredentialRecord,
} from '../../services/aiAppService.js'

const router = Router()

router.use(authMiddleware)

const normalizeProvider = provider => String(provider || '').trim().toLowerCase()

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

const validatePayload = (payload, { isUpdate = false } = {}) => {
  const provider = normalizeProvider(payload.provider)
  if (!isUpdate && !provider) {
    throw new Error('provider 为必填项')
  }

  if (!isUpdate && !ALL_PROVIDERS.includes(provider)) {
    throw new Error('不支持的 provider')
  }

  if (!isUpdate && !String(payload.name || '').trim()) {
    throw new Error('name 为必填项')
  }

  validateHttpUrl(payload.baseUrl)
}

router.get('/status', async (_req, res) => {
  res.json({ code: 200, data: await getAiProviderStatus() })
})

router.get('/providers', (_req, res) => {
  res.json({ code: 200, data: listAiProviders() })
})

router.get('/models', async (_req, res) => {
  res.json({ code: 200, data: await getAiModels() })
})

router.get('/', async (req, res) => {
  const provider = req.query.provider ? normalizeProvider(req.query.provider) : ''
  res.json({ code: 200, data: await getAiCredentials(provider) })
})

router.get('/by-provider/:provider', async (req, res) => {
  const provider = normalizeProvider(req.params.provider)
  res.json({ code: 200, data: await getAiCredentials(provider) })
})

router.post('/', async (req, res) => {
  try {
    validatePayload(req.body)
    const created = await createAiCredentialRecord(req.body)

    res.status(201).json({
      code: 200,
      message: '创建成功',
      data: created,
    })
  } catch (error) {
    res.status(400).json({ code: 400, message: error.message || '创建失败' })
  }
})

router.get('/:id', async (req, res) => {
  const credential = await getAiCredentialDetail(req.params.id)
  if (!credential) {
    return res.status(404).json({ code: 404, message: 'Credential 不存在' })
  }
  return res.json({ code: 200, data: credential })
})

router.put('/:id', async (req, res) => {
  try {
    const updated = await updateAiCredentialRecord(req.params.id, req.body)
    if (!updated) {
      return res.status(404).json({ code: 404, message: 'Credential 不存在' })
    }
    return res.json({
      code: 200,
      message: '更新成功',
      data: updated,
    })
  } catch (error) {
    return res.status(400).json({ code: 400, message: error.message || '更新失败' })
  }
})

router.delete('/:id', async (req, res) => {
  const result = await deleteAiCredentialRecord(req.params.id, {
    migrateTo: req.query.migrateTo ? String(req.query.migrateTo) : '',
    deleteModels: String(req.query.deleteModels || '').toLowerCase() === 'true',
  })
  if (!result.ok) {
    return res.status(result.code).json({ code: result.code, message: result.message, data: result.data })
  }
  return res.json({ code: 200, message: '删除成功', data: { deletedModels: result.deletedModels } })
})

router.post('/:id/test', async (req, res) => {
  const result = await testAiCredentialConnection(req.params.id)
  if (!result) {
    return res.status(404).json({ code: 404, message: 'Credential 不存在' })
  }

  return res.json({ code: 200, data: result, message: result.message })
})

router.post('/:id/discover', async (req, res) => {
  const discovery = await discoverAiCredentialModels(req.params.id)
  if (!discovery) {
    return res.status(404).json({ code: 404, message: 'Credential 不存在' })
  }

  return res.json({ code: 200, data: discovery })
})

router.post('/:id/register-models', async (req, res) => {
  try {
    const result = await registerAiDiscoveredModels(req.params.id, req.body.models || [])
    return res.json({ code: 200, message: '模型已注册', data: result })
  } catch (error) {
    return res.status(400).json({ code: 400, message: error.message || '注册模型失败' })
  }
})

export default router
