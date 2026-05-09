import jwt from 'jsonwebtoken'
import { isTokenRevoked } from '../services/tokenSessionService.js'

const JWT_SECRET = process.env.JWT_SECRET
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h'

if (!JWT_SECRET) {
  throw new Error('Missing required environment variable: JWT_SECRET')
}

export const generateToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
}

export const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch (err) {
    return null
  }
}

export const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ code: 401, message: '未登录或登录已过期' })
  }
  
  const token = authHeader.substring(7)
  if (await isTokenRevoked(token)) {
    return res.status(401).json({ code: 401, message: 'Token无效或已过期' })
  }

  const decoded = verifyToken(token)
  if (!decoded) {
    return res.status(401).json({ code: 401, message: 'Token无效或已过期' })
  }
  
  req.user = decoded
  next()
}
