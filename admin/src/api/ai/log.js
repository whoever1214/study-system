import request from '../index'

export const getAiLogList = params => request.get('/admin/ai/logs', { params })
