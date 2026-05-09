import { deleteCache, getRedisClient, writeJsonCache } from '../cache/redisClient.js'

const SESSION_PREFIX = 'session:token:'
const REVOKED_PREFIX = 'session:revoked:'

function parseJwtExp(token) {
  const [, payload] = String(token).split('.')
  if (!payload) return null

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    return typeof decoded.exp === 'number' ? decoded.exp : null
  } catch {
    return null
  }
}

function secondsUntil(exp) {
  if (!exp) return 24 * 60 * 60
  return Math.max(exp - Math.floor(Date.now() / 1000), 1)
}

export async function storeTokenSession(token, user) {
  const exp = parseJwtExp(token)
  const ttl = secondsUntil(exp)
  await writeJsonCache(`${SESSION_PREFIX}${token}`, {
    userId: user.id,
    username: user.username,
    role: user.role,
    exp,
  }, ttl)
}

export async function revokeTokenSession(token) {
  const exp = parseJwtExp(token)
  const ttl = secondsUntil(exp)
  await deleteCache(`${SESSION_PREFIX}${token}`)
  await writeJsonCache(`${REVOKED_PREFIX}${token}`, { revoked: true }, ttl)
}

export async function isTokenRevoked(token) {
  const client = await getRedisClient()
  const revoked = await client.exists(`${REVOKED_PREFIX}${token}`)
  return revoked > 0
}
