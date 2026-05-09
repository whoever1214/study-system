export const roles = [
  {
    id: 1,
    code: 'super_admin',
    name: '超级管理员',
    description: '拥有所有权限',
    permissions: ['*'],
    userCount: 1,
    createTime: '2026-01-01T00:00:00Z'
  },
  {
    id: 2,
    code: 'teacher',
    name: '教师',
    description: '教学管理权限',
    permissions: ['user:read', 'exam:manage', 'homework:manage'],
    userCount: 2,
    createTime: '2026-01-01T00:00:00Z'
  },
  {
    id: 3,
    code: 'student',
    name: '学生',
    description: '学习权限',
    permissions: ['paper:read', 'homework:read'],
    userCount: 1,
    createTime: '2026-01-01T00:00:00Z'
  },
  {
    id: 4,
    code: 'ai_operator',
    name: 'AI运营',
    description: 'AI服务配置权限',
    permissions: ['ai:read', 'ai:provider:manage', 'ai:prompt:manage'],
    userCount: 0,
    createTime: '2026-04-01T00:00:00Z'
  }
]

let nextRoleId = 5

export const createRole = (roleData) => {
  const role = {
    id: nextRoleId++,
    ...roleData,
    userCount: 0,
    createTime: new Date().toISOString()
  }
  roles.push(role)
  return role
}

export const updateRole = (id, roleData) => {
  const index = roles.findIndex(r => r.id === parseInt(id))
  if (index === -1) return null
  roles[index] = { ...roles[index], ...roleData }
  return roles[index]
}

export const deleteRole = (id) => {
  const index = roles.findIndex(r => r.id === parseInt(id))
  if (index === -1) return false
  roles.splice(index, 1)
  return true
}

export const findRoleById = (id) => roles.find(r => r.id === parseInt(id))
export const findRoleByCode = (code) => roles.find(r => r.code === code)
