import request from '../axios'

export const credentialApi = {
  getStatus: () => request.get('/admin/ai/credentials/status'),
  getEnvStatus: () => request.get('/admin/ai/credentials/env-status'),
  getProviders: () => request.get('/admin/ai/credentials/providers'),
  list: provider => request.get('/admin/ai/credentials', { params: provider ? { provider } : {} }),
  listByProvider: provider => request.get(`/admin/ai/credentials/by-provider/${provider}`),
  getById: id => request.get(`/admin/ai/credentials/${id}`),
  create: data => request.post('/admin/ai/credentials', data),
  update: (id, data) => request.put(`/admin/ai/credentials/${id}`, data),
  delete: (id, params) => request.delete(`/admin/ai/credentials/${id}`, { params }),
  test: id => request.post(`/admin/ai/credentials/${id}/test`),
  discover: id => request.post(`/admin/ai/credentials/${id}/discover`),
  registerModels: (id, models) => request.post(`/admin/ai/credentials/${id}/register-models`, { models }),
  getModels: () => request.get('/admin/ai/credentials/models'),
  getDefaults: () => request.get('/admin/ai/credentials/defaults'),
  updateDefaults: data => request.put('/admin/ai/credentials/defaults', data),
  migrateFromEnv: () => request.post('/admin/ai/credentials/migrate-from-env'),
}
