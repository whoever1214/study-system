import request from '../index'

export const getUserList = (params) => request.get('/admin/users', { params })

export const getUserDetail = (id) => request.get(`/admin/users/${id}`)

export const createUser = (data) => request.post('/admin/users', data)

export const updateUser = (id, data) => request.put(`/admin/users/${id}`, data)

export const deleteUser = (id) => request.delete(`/admin/users/${id}`)

export const updateUserStatus = (id, data) => request.patch(`/admin/users/${id}/status`, data)
