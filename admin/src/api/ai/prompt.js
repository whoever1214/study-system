import request from '../index'

export const promptApi = {
  list: params => request.get('/admin/ai/prompts', { params }),
  getById: id => request.get(`/admin/ai/prompts/${id}`),
  create: data => request.post('/admin/ai/prompts', data),
  update: (id, data) => request.put(`/admin/ai/prompts/${id}`, data),
  delete: id => request.delete(`/admin/ai/prompts/${id}`),
}
