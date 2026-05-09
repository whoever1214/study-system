import { Router } from 'express'
import { authMiddleware } from '../../utils/jwt.js'
import {
  createAiPromptRecord,
  deleteAiPromptRecord,
  getAiPromptDetail,
  getAiPrompts,
  updateAiPromptRecord,
} from '../../services/aiAppService.js'

const router = Router()

router.use(authMiddleware)

router.get('/', async (req, res) => {
  const list = await getAiPrompts(req.query)
  res.json({ code: 200, data: { list, total: list.length } })
})

router.get('/:id', async (req, res) => {
  const prompt = await getAiPromptDetail(req.params.id)
  if (!prompt) {
    return res.status(404).json({ code: 404, message: 'Prompt 不存在' })
  }
  res.json({ code: 200, data: prompt })
})

router.post('/', async (req, res) => {
  const result = await createAiPromptRecord(req.body)
  if (!result.ok) {
    return res.status(result.code).json({ code: result.code, message: result.message })
  }
  res.json({ code: 200, message: '创建成功', data: result.data })
})

router.put('/:id', async (req, res) => {
  const result = await updateAiPromptRecord(req.params.id, req.body)
  if (!result.ok) {
    return res.status(result.code).json({ code: result.code, message: result.message })
  }
  res.json({ code: 200, message: '更新成功', data: result.data })
})

router.delete('/:id', async (req, res) => {
  if (!(await deleteAiPromptRecord(req.params.id))) {
    return res.status(404).json({ code: 404, message: 'Prompt 不存在' })
  }
  res.json({ code: 200, message: '删除成功' })
})

export default router
