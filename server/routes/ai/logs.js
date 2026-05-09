import { Router } from 'express'
import { authMiddleware } from '../../utils/jwt.js'
import { getAiLogs } from '../../services/aiAppService.js'

const router = Router()

router.use(authMiddleware)

router.get('/', async (req, res) => {
  res.json({ code: 200, data: await getAiLogs(req.query) })
})

export default router
