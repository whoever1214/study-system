import { prisma } from '../db/client.js'

const baseUserInclude = {
  roles: {
    include: {
      role: {
        include: {
          permissions: {
            include: {
              permission: true,
            },
          },
        },
      },
    },
  },
  teacherProfile: true,
  studentProfile: true,
}

export async function findUserWithAccessByUsername(username) {
  if (!username) {
    return null
  }

  return prisma.user.findUnique({
    where: { username },
    include: baseUserInclude,
  })
}

export async function findUserWithAccessById(id) {
  if (!id) {
    return null
  }

  return prisma.user.findUnique({
    where: { id: BigInt(id) },
    include: baseUserInclude,
  })
}

export async function listUsersPage({ page = 1, pageSize = 20, username, name, status }) {
  const where = {
    ...(username ? { username: { contains: username } } : {}),
    ...(name ? { name: { contains: name } } : {}),
    ...(status ? { status } : {}),
  }

  const [total, list] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        roles: {
          include: {
            role: true,
          },
        },
      },
    }),
  ])

  return { total, list, page, pageSize }
}

export async function findUserDetailById(id) {
  if (!id) {
    return null
  }

  return prisma.user.findUnique({
    where: { id: BigInt(id) },
    include: {
      roles: {
        include: {
          role: true,
        },
      },
    },
  })
}

export async function existsUserByUsername(username, excludeUserId) {
  if (!username) {
    return false
  }

  const user = await prisma.user.findFirst({
    where: {
      username,
      ...(excludeUserId ? { id: { not: BigInt(excludeUserId) } } : {}),
    },
    select: { id: true },
  })

  return Boolean(user)
}

export async function findRolesByCodes(roleCodes = []) {
  if (!roleCodes.length) {
    return []
  }

  return prisma.role.findMany({
    where: {
      code: { in: roleCodes },
    },
    select: { id: true, code: true },
  })
}

export async function createUserRecord({ username, passwordHash, name, email, phone, status, roleCodes = [] }) {
  const roles = await findRolesByCodes(roleCodes)

  return prisma.user.create({
    data: {
      username,
      passwordHash,
      name,
      email: email || null,
      phone: phone || null,
      status,
      roles: roles.length
        ? {
            create: roles.map(role => ({
              roleId: role.id,
            })),
          }
        : undefined,
    },
    include: {
      roles: {
        include: {
          role: true,
        },
      },
    },
  })
}

export async function updateUserRecord(id, { username, passwordHash, name, email, phone, status, roleCodes }) {
  const userId = BigInt(id)
  const roleAssignments = Array.isArray(roleCodes)
    ? await findRolesByCodes(roleCodes)
    : null

  return prisma.user.update({
    where: { id: userId },
    data: {
      ...(username !== undefined ? { username } : {}),
      ...(passwordHash !== undefined ? { passwordHash } : {}),
      ...(name !== undefined ? { name } : {}),
      ...(email !== undefined ? { email: email || null } : {}),
      ...(phone !== undefined ? { phone: phone || null } : {}),
      ...(status !== undefined ? { status } : {}),
      ...(roleAssignments
        ? {
            roles: {
              deleteMany: {},
              create: roleAssignments.map(role => ({ roleId: role.id })),
            },
          }
        : {}),
    },
    include: {
      roles: {
        include: {
          role: true,
        },
      },
    },
  })
}

export async function deleteUserRecord(id) {
  await prisma.user.delete({
    where: { id: BigInt(id) },
  })
}
