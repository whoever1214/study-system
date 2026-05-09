import request from '../axios'

export const chatWithProvider = data => request.post('/admin/ai/chat', data)
