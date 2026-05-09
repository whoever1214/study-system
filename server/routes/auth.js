import { Router } from 'express'
import { generateToken, authMiddleware } from '../utils/jwt.js'
import { notFound } from '../utils/response.js'
import { authenticateUser, getAuthenticatedUserById } from '../services/authService.js'
import { revokeTokenSession, storeTokenSession } from '../services/tokenSessionService.js'

const router = Router()

router.post('/login', async (req, res) => {
  const { username, password } = req.body
  
  if (!username || !password) {
    return res.status(400).json({ code: 400, message: '用户名和密码不能为空' })
  }

  const result = await authenticateUser(username, password)
  if (!result.ok) {
    return res.status(result.code).json({ code: result.code, message: result.message })
  }
  
  const token = generateToken({
    id: result.authUser.id,
    username: result.authUser.username,
    name: result.authUser.name,
    role: result.authUser.role,
  })

  await storeTokenSession(token, result.authUser)
  
  res.json({
    code: 200,
    message: '登录成功',
    data: {
      token,
      user: result.authUser,
    },
  })
})

router.get('/me', authMiddleware, async (req, res) => {
  const result = await getAuthenticatedUserById(req.user.id)
  if (!result) {
    return notFound(res, '用户不存在')
  }
  
  res.json({
    code: 200,
    data: result.authUser,
  })
})

router.post('/logout', authMiddleware, async (req, res) => {
  const authHeader = req.headers.authorization || ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.substring(7) : ''
  if (token) {
    await revokeTokenSession(token)
  }
  res.json({ code: 200, message: '退出成功' })
})

export default router
