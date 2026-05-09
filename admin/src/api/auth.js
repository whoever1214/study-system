import request from './index'

export const login = (data) => request.post('/admin/auth/login', data)

export const getCurrentUser = () => request.get('/admin/auth/me')

export const logout = () => request.post('/admin/auth/logout')
