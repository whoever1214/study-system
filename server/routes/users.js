import { Router } from 'express'
import { authMiddleware } from '../utils/jwt.js'
import { res, notFound } from '../utils/response.js'
import {
  createManagedUser,
  getUserDetail,
  getUsersPage,
  removeManagedUser,
  updateManagedUser,
  updateManagedUserStatus,
} from '../services/userService.js'

const router = Router()
router.use(authMiddleware)

router.get('/', async (req, res) => {
  const data = await getUsersPage(req.query)
  res.json({ code: 200, data })
})

router.get('/:id', async (req, res) => {
  const user = await getUserDetail(req.params.id)
  if (!user) {
    return notFound(res, '用户不存在')
  }
  
  res.json({
    code: 200,
    data: user,
  })
})

router.post('/', async (req, res) => {
  const result = await createManagedUser(req.body)
  if (!result.ok) {
    return res.status(result.code).json({ code: result.code, message: result.message })
  }

  res.json({
    code: 200,
    message: '创建成功',
    data: result.data,
  })
})

router.put('/:id', async (req, res) => {
  const result = await updateManagedUser(req.params.id, req.body)
  if (!result.ok) {
    return res.status(result.code).json({ code: result.code, message: result.message })
  }
  
  res.json({
    code: 200,
    message: '更新成功',
    data: result.data,
  })
})

router.delete('/:id', async (req, res) => {
  const result = await removeManagedUser(req.params.id)
  if (!result.ok) {
    return notFound(res, '用户不存在')
  }
  res.json({ code: 200, message: '删除成功' })
})

router.patch('/:id/status', async (req, res) => {
  const { status } = req.body
  const result = await updateManagedUserStatus(req.params.id, status)
  if (!result.ok) {
    return notFound(res, '用户不存在')
  }
  res.json({ code: 200, message: '状态更新成功' })
})

export default router
