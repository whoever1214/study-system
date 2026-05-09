import request from './index'

export const getDashboardOverview = () => request.get('/admin/dashboard/overview')
