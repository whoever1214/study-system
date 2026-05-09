import bcrypt from 'bcryptjs'
import { deleteCacheByPrefix, readJsonCache, writeJsonCache } from '../cache/redisClient.js'
import {
  createUserRecord,
  deleteUserRecord,
  existsUserByUsername,
  findUserDetailById,
  listUsersPage,
  updateUserRecord,
} from '../repositories/userRepository.js'

const USER_PAGE_CACHE_TTL_SECONDS = 90
const USER_PAGE_CACHE_PREFIX = 'page:admin:users:'

const serializeRoleCode = roles => roles[0]?.role?.code || null
const normalizeStatus = status => (typeof status === 'string' ? status.toUpperCase() : status)
const serializeStatus = status => status.toLowerCase()
const buildUserPageCacheKey = query => `page:admin:users:${JSON.stringify({
  page: Number(query.page || 1),
  pageSize: Number(query.pageSize || query.limit || 20),
  username: query.username || '',
  name: query.name || '',
  status: normalizeStatus(query.status) || '',
})}`

const serializeUserBase = user => ({
  id: Number(user.id),
  username: user.username,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: serializeRoleCode(user.roles),
  status: serializeStatus(user.status),
  createTime: user.createdAt.toISOString(),
})

export function serializeUserListItem(user) {
  return serializeUserBase(user)
}

export function serializeUserDetail(user) {
  return serializeUserBase(user)
}

export async function getUsersPage(query) {
  const currentPage = Number(query.page || 1)
  const pageSize = Number(query.pageSize || query.limit || 20)
  const cacheKey = buildUserPageCacheKey(query)
  const cached = await readJsonCache(cacheKey)
  if (cached) {
    return cached
  }

  const result = await listUsersPage({
    page: currentPage,
    pageSize,
    username: query.username,
    name: query.name,
    status: normalizeStatus(query.status),
  })

  const payload = {
    list: result.list.map(serializeUserListItem),
    total: result.total,
    page: currentPage,
    pageSize,
  }

  await writeJsonCache(cacheKey, payload, USER_PAGE_CACHE_TTL_SECONDS)
  return payload
}

export async function getUserDetail(id) {
  const user = await findUserDetailById(id)
  if (!user) {
    return null
  }

  return serializeUserDetail(user)
}

export async function createManagedUser(payload) {
  const { username, password, name, email, phone, role, status } = payload

  if (!username || !password || !name) {
    return { ok: false, code: 400, message: '缺少必填字段' }
  }

  if (await existsUserByUsername(username)) {
    return { ok: false, code: 400, message: '用户名已存在' }
  }

  const user = await createUserRecord({
    username,
    passwordHash: bcrypt.hashSync(password, 10),
    name,
    email,
    phone,
    status: normalizeStatus(status) || 'ACTIVE',
    roleCodes: role ? [role] : [],
  })

  await deleteCacheByPrefix(USER_PAGE_CACHE_PREFIX)

  return {
    ok: true,
    data: serializeUserDetail(user),
  }
}

export async function updateManagedUser(id, payload) {
  const existing = await findUserDetailById(id)
  if (!existing) {
    return { ok: false, code: 404, message: '用户不存在' }
  }

  if (payload.username && (await existsUserByUsername(payload.username, id))) {
    return { ok: false, code: 400, message: '用户名已存在' }
  }

  const user = await updateUserRecord(id, {
    ...(payload.username !== undefined ? { username: payload.username } : {}),
    ...(payload.password ? { passwordHash: bcrypt.hashSync(payload.password, 10) } : {}),
    ...(payload.name !== undefined ? { name: payload.name } : {}),
    ...(payload.email !== undefined ? { email: payload.email } : {}),
    ...(payload.phone !== undefined ? { phone: payload.phone } : {}),
    ...(payload.status !== undefined ? { status: normalizeStatus(payload.status) } : {}),
    ...(payload.role !== undefined ? { roleCodes: payload.role ? [payload.role] : [] } : {}),
  })

  await deleteCacheByPrefix(USER_PAGE_CACHE_PREFIX)

  return {
    ok: true,
    data: serializeUserDetail(user),
  }
}

export async function removeManagedUser(id) {
  const existing = await findUserDetailById(id)
  if (!existing) {
    return { ok: false, code: 404, message: '用户不存在' }
  }

  await deleteUserRecord(id)
  await deleteCacheByPrefix(USER_PAGE_CACHE_PREFIX)
  return { ok: true }
}

export async function updateManagedUserStatus(id, status) {
  const existing = await findUserDetailById(id)
  if (!existing) {
    return { ok: false, code: 404, message: '用户不存在' }
  }

  await updateUserRecord(id, {
    status: normalizeStatus(status),
  })

  await deleteCacheByPrefix(USER_PAGE_CACHE_PREFIX)
  return { ok: true }
}
