import {
  createMenuRecord,
  createRoleRecord,
  deleteMenuRecord,
  deleteRoleRecord,
  findMenuById,
  findRoleByCode,
  findRoleWithRelationsById,
  listMenusWithRelations,
  listPermissionRecords,
  listRolesWithRelations,
  updateMenuRecord,
  updateRoleRecord,
} from '../repositories/adminMetaRepository.js'
import { deleteCaches, readJsonCache, writeJsonCache } from '../cache/redisClient.js'

const ROLE_LIST_CACHE_KEY = 'page:admin:roles:list'
const PERMISSION_TREE_CACHE_KEY = 'page:admin:permissions:tree'
const MENU_TREE_CACHE_KEY = 'page:admin:menus:tree'
const ADMIN_META_CACHE_TTL_SECONDS = 120

async function readThroughCache(key, resolver, ttlSeconds = ADMIN_META_CACHE_TTL_SECONDS) {
  const cached = await readJsonCache(key)
  if (cached) {
    return cached
  }

  const data = await resolver()
  await writeJsonCache(key, data, ttlSeconds)
  return data
}

async function invalidateAdminMetaCaches(keys = []) {
  await deleteCaches(keys)
}

function buildPermissionTree(records) {
  const grouped = new Map()
  for (const record of records) {
    if (!grouped.has(record.module)) {
      grouped.set(record.module, [])
    }
    grouped.get(record.module).push({ id: record.code, name: record.name })
  }

  return Array.from(grouped.entries()).map(([module, children]) => ({
    id: module,
    name: module === 'dashboard' ? '控制台' : module === 'system' ? '系统管理' : module === 'ai' ? 'AI 服务管理' : module,
    children,
  }))
}

function serializeRole(role) {
  return {
    id: Number(role.id),
    code: role.code,
    name: role.name,
    description: role.description,
    permissions: role.permissions.map(item => item.permission.code),
    userCount: role.users.length,
    createTime: role.createdAt.toISOString(),
  }
}

function sortMenus(items) {
  return [...items].sort((a, b) => (a.order || 0) - (b.order || 0))
}

function buildMenuTree(records) {
  const normalized = records.map(menu => ({
    id: Number(menu.id),
    name: menu.name,
    path: menu.path,
    icon: menu.icon,
    parentId: menu.parentId ? Number(menu.parentId) : null,
    order: menu.order,
    permission: menu.permissionCode || '',
    createTime: menu.createdAt.toISOString(),
  }))

  const sortedMenus = sortMenus(normalized)
  const nodeMap = new Map(
    sortedMenus.map(menu => [
      menu.id,
      {
        ...menu,
        children: [],
      },
    ])
  )

  const roots = []
  for (const menu of sortedMenus) {
    const node = nodeMap.get(menu.id)
    if (menu.parentId == null) {
      roots.push(node)
      continue
    }

    const parent = nodeMap.get(menu.parentId)
    if (parent) parent.children.push(node)
    else roots.push(node)
  }

  return roots.map(node => ({
    ...node,
    ...(node.children.length === 0 ? { children: undefined } : { children: sortMenus(node.children) }),
  }))
}

export async function getRoleList() {
  return readThroughCache(ROLE_LIST_CACHE_KEY, async () => {
    const roles = await listRolesWithRelations()
    return roles.map(serializeRole)
  })
}

export async function getRoleDetail(id) {
  const role = await findRoleWithRelationsById(id)
  return role ? serializeRole(role) : null
}

export async function createRoleService(payload) {
  const { code, name, description, permissions } = payload
  if (!code || !name) {
    return { ok: false, code: 400, message: '缺少必填字段' }
  }
  if (await findRoleByCode(code)) {
    return { ok: false, code: 400, message: '角色代码已存在' }
  }
  const role = await createRoleRecord({ code, name, description, permissions: permissions || [] })
  await invalidateAdminMetaCaches([ROLE_LIST_CACHE_KEY, PERMISSION_TREE_CACHE_KEY])
  return { ok: true, data: serializeRole(role) }
}

export async function updateRoleService(id, payload) {
  const existing = await findRoleWithRelationsById(id)
  if (!existing) return { ok: false, code: 404, message: '角色不存在' }
  const role = await updateRoleRecord(id, payload)
  await invalidateAdminMetaCaches([ROLE_LIST_CACHE_KEY, PERMISSION_TREE_CACHE_KEY])
  return { ok: true, data: serializeRole(role) }
}

export async function deleteRoleService(id) {
  const existing = await findRoleWithRelationsById(id)
  if (!existing) return false
  await deleteRoleRecord(id)
  await invalidateAdminMetaCaches([ROLE_LIST_CACHE_KEY, PERMISSION_TREE_CACHE_KEY])
  return true
}

export async function getPermissionTree() {
  return readThroughCache(PERMISSION_TREE_CACHE_KEY, async () => {
    const permissions = await listPermissionRecords()
    return buildPermissionTree(permissions)
  })
}

export async function getMenuTree() {
  return readThroughCache(MENU_TREE_CACHE_KEY, async () => {
    const menus = await listMenusWithRelations()
    return buildMenuTree(menus)
  })
}

export async function createMenuService(payload) {
  if (!payload.name) {
    return { ok: false, code: 400, message: '菜单名称不能为空' }
  }
  const menu = await createMenuRecord(payload)
  await invalidateAdminMetaCaches([MENU_TREE_CACHE_KEY])
  return {
    ok: true,
    data: {
      id: Number(menu.id),
      name: menu.name,
      path: menu.path,
      icon: menu.icon,
      parentId: menu.parentId ? Number(menu.parentId) : null,
      order: menu.order,
      permission: menu.permissionCode || '',
      createTime: menu.createdAt.toISOString(),
    },
  }
}

export async function updateMenuService(id, payload) {
  const existing = await findMenuById(id)
  if (!existing) return { ok: false, code: 404, message: '菜单不存在' }
  const menu = await updateMenuRecord(id, payload)
  await invalidateAdminMetaCaches([MENU_TREE_CACHE_KEY])
  return {
    ok: true,
    data: {
      id: Number(menu.id),
      name: menu.name,
      path: menu.path,
      icon: menu.icon,
      parentId: menu.parentId ? Number(menu.parentId) : null,
      order: menu.order,
      permission: menu.permissionCode || '',
      createTime: menu.createdAt.toISOString(),
    },
  }
}

export async function deleteMenuService(id) {
  const existing = await findMenuById(id)
  if (!existing) return false
  await deleteMenuRecord(id)
  await invalidateAdminMetaCaches([MENU_TREE_CACHE_KEY])
  return true
}
