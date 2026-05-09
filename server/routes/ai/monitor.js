import { Router } from 'express'
import { authMiddleware } from '../../utils/jwt.js'
import { getAiMonitorOverview } from '../../services/aiAppService.js'

const router = Router()

router.use(authMiddleware)

router.get('/overview', async (_req, res) => {
  res.json({ code: 200, data: await getAiMonitorOverview() })
})

export default router
