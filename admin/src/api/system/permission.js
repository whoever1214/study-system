import request from '../index'

export const getPermissionTree = () => request.get('/admin/permissions/tree')
