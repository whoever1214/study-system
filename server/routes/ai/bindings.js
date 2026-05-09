import { Router } from 'express'
import { authMiddleware } from '../../utils/jwt.js'
import {
  createAiBindingRecord,
  deleteAiBindingRecord,
  getAiBindingDetail,
  getAiBindings,
  updateAiBindingRecord,
} from '../../services/aiAppService.js'

const router = Router()

router.use(authMiddleware)

router.get('/', async (req, res) => {
  res.json({ code: 200, data: await getAiBindings(req.query) })
})

router.get('/:id', async (req, res) => {
  const binding = await getAiBindingDetail(req.params.id)
  if (!binding) {
    return res.status(404).json({ code: 404, message: '绑定不存在' })
  }
  res.json({ code: 200, data: binding })
})

router.post('/', async (req, res) => {
  const result = await createAiBindingRecord(req.body)
  if (!result.ok) {
    return res.status(result.code).json({ code: result.code, message: result.message })
  }
  res.json({ code: 200, message: '创建成功', data: result.data })
})

router.put('/:id', async (req, res) => {
  const result = await updateAiBindingRecord(req.params.id, req.body)
  if (!result.ok) {
    return res.status(result.code).json({ code: result.code, message: result.message })
  }
  res.json({ code: 200, message: '更新成功', data: result.data })
})

router.delete('/:id', async (req, res) => {
  if (!(await deleteAiBindingRecord(req.params.id))) {
    return res.status(404).json({ code: 404, message: '绑定不存在' })
  }
  res.json({ code: 200, message: '删除成功' })
})

export default router
