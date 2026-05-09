import { Router } from 'express'
import { authMiddleware } from '../utils/jwt.js'
import { getDashboardOverview } from '../services/dashboardService.js'

const router = Router()

router.use(authMiddleware)

router.get('/overview', async (_req, res) => {
  res.json({
    code: 200,
    data: await getDashboardOverview(),
  })
})

export default router
