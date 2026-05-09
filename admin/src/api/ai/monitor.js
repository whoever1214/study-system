import request from '../index'

export const getMonitorOverview = () => request.get('/admin/ai/monitor/overview')
