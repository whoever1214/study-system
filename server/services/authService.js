import bcrypt from 'bcryptjs'
import { findUserWithAccessById, findUserWithAccessByUsername } from '../repositories/userRepository.js'

const flattenRolePermissions = (roles = []) => {
  const permissionSet = new Set()

  for (const userRole of roles) {
    for (const rolePermission of userRole.role?.permissions || []) {
      permissionSet.add(rolePermission.permission.code)
    }
  }

  return Array.from(permissionSet)
}

const normalizePrimaryRole = (roles = []) => roles[0]?.role?.code || null

export const serializeAuthUserFromEntity = user => ({
  id: Number(user.id),
  username: user.username,
  name: user.name,
  role: normalizePrimaryRole(user.roles),
  permissions: flattenRolePermissions(user.roles),
  avatar: null,
})

export async function authenticateUser(username, password) {
  const user = await findUserWithAccessByUsername(username)
  if (!user) {
    return { ok: false, code: 401, message: '用户名或密码错误' }
  }

  const isPasswordValid = bcrypt.compareSync(password, user.passwordHash)
  if (!isPasswordValid) {
    return { ok: false, code: 401, message: '用户名或密码错误' }
  }

  if (user.status !== 'ACTIVE') {
    return { ok: false, code: 403, message: '账号已被禁用' }
  }

  return {
    ok: true,
    user,
    authUser: serializeAuthUserFromEntity(user),
  }
}

export async function getAuthenticatedUserById(id) {
  const user = await findUserWithAccessById(id)
  if (!user) {
    return null
  }

  return {
    user,
    authUser: serializeAuthUserFromEntity(user),
  }
}
