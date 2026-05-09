import { Router } from 'express'
import { authMiddleware } from '../utils/jwt.js'
import { res, notFound } from '../utils/response.js'
import {
  createMenuService,
  deleteMenuService,
  getMenuTree,
  updateMenuService,
} from '../services/adminMetaService.js'

const router = Router()
router.use(authMiddleware)

router.get('/', async (req, res) => {
  res.json({ code: 200, data: await getMenuTree() })
})

router.post('/', async (req, res) => {
  const result = await createMenuService(req.body)
  if (!result.ok) {
    return res.status(result.code).json({ code: result.code, message: result.message })
  }
  res.json({ code: 200, message: '创建成功', data: result.data })
})

router.put('/:id', async (req, res) => {
  const result = await updateMenuService(req.params.id, req.body)
  if (!result.ok) {
    return notFound(res, '菜单不存在')
  }
  res.json({ code: 200, message: '更新成功', data: result.data })
})

router.delete('/:id', async (req, res) => {
  if (!(await deleteMenuService(req.params.id))) {
    return notFound(res, '菜单不存在')
  }
  res.json({ code: 200, message: '删除成功' })
})

export default router
