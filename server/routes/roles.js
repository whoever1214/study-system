import { Router } from 'express'
import { authMiddleware } from '../utils/jwt.js'
import { res, notFound } from '../utils/response.js'
import {
  createRoleService,
  deleteRoleService,
  getRoleDetail,
  getRoleList,
  updateRoleService,
} from '../services/adminMetaService.js'

const router = Router()
router.use(authMiddleware)

router.get('/', async (req, res) => {
  res.json({ code: 200, data: await getRoleList() })
})

router.get('/:id', async (req, res) => {
  const role = await getRoleDetail(req.params.id)
  if (!role) {
    return notFound(res, '角色不存在')
  }
  res.json({ code: 200, data: role })
})

router.post('/', async (req, res) => {
  const result = await createRoleService(req.body)
  if (!result.ok) {
    return res.status(result.code).json({ code: result.code, message: result.message })
  }
  res.json({ code: 200, message: '创建成功', data: result.data })
})

router.put('/:id', async (req, res) => {
  const result = await updateRoleService(req.params.id, req.body)
  if (!result.ok) {
    return res.status(result.code).json({ code: result.code, message: result.message })
  }
  res.json({ code: 200, message: '更新成功', data: result.data })
})

router.delete('/:id', async (req, res) => {
  if (!(await deleteRoleService(req.params.id))) {
    return notFound(res, '角色不存在')
  }
  res.json({ code: 200, message: '删除成功' })
})

export default router
