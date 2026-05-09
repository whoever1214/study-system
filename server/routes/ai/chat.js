import { Router } from 'express'
import { authMiddleware } from '../../utils/jwt.js'
import { performAiChat } from '../../services/aiAppService.js'

const router = Router()

router.use(authMiddleware)

router.post('/', async (req, res) => {
  const result = await performAiChat({
    ...req.body,
    userId: req.user?.id || req.user?.userId || req.user?.sub || 'anonymous',
  })
  if (!result.ok) {
    return res.status(result.code).json({ code: result.code, message: result.message })
  }

  return res.json({
    code: 200,
    message: '调用成功',
    data: result.data,
  })
})

export default router
