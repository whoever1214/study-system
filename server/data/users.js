import { v4 as uuidv4 } from 'uuid'
import bcrypt from 'bcryptjs'

const hashPassword = (password) => bcrypt.hashSync(password, 10)

export const users = [
  {
    id: 1,
    username: 'admin',
    password: hashPassword('admin123'),
    name: '超级管理员',
    email: 'admin@example.com',
    phone: '13800138000',
    role: 'super_admin',
    status: 'active',
    createTime: '2026-01-01T00:00:00Z'
  },
  {
    id: 2,
    username: 'teacher001',
    password: hashPassword('123456'),
    name: '张老师',
    email: 'zhang@example.com',
    phone: '13800138001',
    role: 'teacher',
    status: 'active',
    createTime: '2026-01-15T00:00:00Z'
  },
  {
    id: 3,
    username: 'teacher002',
    password: hashPassword('123456'),
    name: '李老师',
    email: 'li@example.com',
    phone: '13800138002',
    role: 'teacher',
    status: 'active',
    createTime: '2026-02-01T00:00:00Z'
  },
  {
    id: 4,
    username: 'student001',
    password: hashPassword('123456'),
    name: '王小明',
    email: 'wang@example.com',
    phone: '13800138003',
    role: 'student',
    status: 'active',
    createTime: '2026-03-01T00:00:00Z'
  }
]

let nextUserId = 5

export const createUser = (userData) => {
  const user = {
    id: nextUserId++,
    ...userData,
    password: hashPassword(userData.password),
    status: userData.status || 'active',
    createTime: new Date().toISOString()
  }
  users.push(user)
  return user
}

export const updateUser = (id, userData) => {
  const index = users.findIndex(u => u.id === parseInt(id))
  if (index === -1) return null
  if (userData.password) {
    userData.password = hashPassword(userData.password)
  }
  users[index] = { ...users[index], ...userData }
  return users[index]
}

export const deleteUser = (id) => {
  const index = users.findIndex(u => u.id === parseInt(id))
  if (index === -1) return false
  users.splice(index, 1)
  return true
}

export const findUserByUsername = (username) => users.find(u => u.username === username)
export const findUserById = (id) => users.find(u => u.id === parseInt(id))
