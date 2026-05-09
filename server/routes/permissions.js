import { Router } from 'express'
import { authMiddleware } from '../utils/jwt.js'
import { getPermissionTree } from '../services/adminMetaService.js'

const router = Router()

router.use(authMiddleware)

router.get('/tree', async (_req, res) => {
  res.json({ code: 200, data: await getPermissionTree() })
})

export default router
