import { createClient } from 'redis'

const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379'

let clientPromise

function createRedisSingleton() {
  const client = createClient({ url: redisUrl })
  client.on('error', error => {
    console.error('[redis] error:', error)
  })
  return client
}

export async function getRedisClient() {
  if (!clientPromise) {
    const client = createRedisSingleton()
    clientPromise = client.connect().then(() => client)
  }

  return clientPromise
}

export async function readJsonCache(key) {
  const client = await getRedisClient()
  const raw = await client.get(key)
  return raw ? JSON.parse(raw) : null
}

export async function writeJsonCache(key, value, ttlSeconds) {
  const client = await getRedisClient()
  const payload = JSON.stringify(value)
  if (ttlSeconds && ttlSeconds > 0) {
    await client.set(key, payload, { EX: ttlSeconds })
    return
  }
  await client.set(key, payload)
}

export async function deleteCache(key) {
  const client = await getRedisClient()
  await client.del(key)
}

export async function deleteCaches(keys = []) {
  if (!Array.isArray(keys) || keys.length === 0) {
    return 0
  }

  const client = await getRedisClient()
  return client.del(keys)
}

export async function deleteCacheByPrefix(prefix) {
  if (!prefix) {
    return 0
  }

  const client = await getRedisClient()
  const keys = []
  for await (const key of client.scanIterator({ MATCH: `${prefix}*` })) {
    keys.push(key)
  }

  if (keys.length === 0) {
    return 0
  }

  return client.del(keys)
}

export async function incrementCounter(key, ttlSeconds) {
  const client = await getRedisClient()
  const value = await client.incr(key)
  if (ttlSeconds && value === 1) {
    await client.expire(key, ttlSeconds)
  }
  return value
}

export async function incrementCounterBy(key, amount = 1, ttlSeconds) {
  const client = await getRedisClient()
  const value = await client.incrBy(key, amount)
  if (ttlSeconds && value === amount) {
    await client.expire(key, ttlSeconds)
  }
  return value
}

export async function appendToJsonListCache(key, value, { ttlSeconds, limit } = {}) {
  const client = await getRedisClient()
  const current = await readJsonCache(key)
  const items = Array.isArray(current) ? current : []
  const nextItems = [value, ...items]
  const trimmed = typeof limit === 'number' && limit > 0 ? nextItems.slice(0, limit) : nextItems
  await writeJsonCache(key, trimmed, ttlSeconds)
  return trimmed
}

export async function readCounter(key) {
  const client = await getRedisClient()
  const raw = await client.get(key)
  return raw == null ? 0 : Number(raw)
}
