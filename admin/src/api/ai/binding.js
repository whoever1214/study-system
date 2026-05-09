import request from '../index'

export const bindingApi = {
  list: params => request.get('/admin/ai/bindings', { params }),
  getById: id => request.get(`/admin/ai/bindings/${id}`),
  create: data => request.post('/admin/ai/bindings', data),
  update: (id, data) => request.put(`/admin/ai/bindings/${id}`, data),
  delete: id => request.delete(`/admin/ai/bindings/${id}`),
}
