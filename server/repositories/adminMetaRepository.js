import { prisma } from '../db/client.js'

export async function listRolesWithRelations() {
  return prisma.role.findMany({
    orderBy: { createdAt: 'asc' },
    include: {
      users: true,
      permissions: {
        include: {
          permission: true,
        },
      },
    },
  })
}

export async function findRoleWithRelationsById(id) {
  return prisma.role.findUnique({
    where: { id: BigInt(id) },
    include: {
      users: true,
      permissions: {
        include: {
          permission: true,
        },
      },
    },
  })
}

export async function findRoleByCode(code) {
  return prisma.role.findUnique({ where: { code } })
}

export async function createRoleRecord({ code, name, description, permissions = [] }) {
  const permissionRecords = await prisma.permission.findMany({
    where: { code: { in: permissions } },
    select: { id: true },
  })

  return prisma.role.create({
    data: {
      code,
      name,
      description,
      permissions: permissionRecords.length
        ? {
            create: permissionRecords.map(permission => ({ permissionId: permission.id })),
          }
        : undefined,
    },
    include: {
      users: true,
      permissions: { include: { permission: true } },
    },
  })
}

export async function updateRoleRecord(id, { code, name, description, permissions }) {
  const permissionRecords = Array.isArray(permissions)
    ? await prisma.permission.findMany({
        where: { code: { in: permissions } },
        select: { id: true },
      })
    : null

  return prisma.role.update({
    where: { id: BigInt(id) },
    data: {
      ...(code !== undefined ? { code } : {}),
      ...(name !== undefined ? { name } : {}),
      ...(description !== undefined ? { description } : {}),
      ...(permissionRecords
        ? {
            permissions: {
              deleteMany: {},
              create: permissionRecords.map(permission => ({ permissionId: permission.id })),
            },
          }
        : {}),
    },
    include: {
      users: true,
      permissions: { include: { permission: true } },
    },
  })
}

export async function deleteRoleRecord(id) {
  await prisma.role.delete({ where: { id: BigInt(id) } })
}

export async function listPermissionRecords() {
  return prisma.permission.findMany({ orderBy: [{ module: 'asc' }, { code: 'asc' }] })
}

export async function listMenusWithRelations() {
  return prisma.menu.findMany({
    orderBy: [{ order: 'asc' }, { id: 'asc' }],
  })
}

export async function createMenuRecord(data) {
  return prisma.menu.create({
    data: {
      name: data.name,
      path: data.path ?? null,
      icon: data.icon ?? '',
      parentId: data.parentId != null ? BigInt(data.parentId) : null,
      order: data.order ?? 0,
      permissionCode: data.permission ?? null,
    },
  })
}

export async function updateMenuRecord(id, data) {
  return prisma.menu.update({
    where: { id: BigInt(id) },
    data: {
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.path !== undefined ? { path: data.path } : {}),
      ...(data.icon !== undefined ? { icon: data.icon } : {}),
      ...(data.parentId !== undefined ? { parentId: data.parentId == null ? null : BigInt(data.parentId) } : {}),
      ...(data.order !== undefined ? { order: data.order } : {}),
      ...(data.permission !== undefined ? { permissionCode: data.permission || null } : {}),
    },
  })
}

export async function deleteMenuRecord(id) {
  await prisma.menu.delete({ where: { id: BigInt(id) } })
}

export async function findMenuById(id) {
  return prisma.menu.findUnique({ where: { id: BigInt(id) } })
}
