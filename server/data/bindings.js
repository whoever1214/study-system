export const bindings = [
  {
    id: 1,
    scenario: '课堂互动',
    promptId: 1,
    credentialId: 'cred-1',
    model: 'deepseek-ai/DeepSeek-V3',
    status: 'active',
    remark: '课堂问答默认绑定',
    createdAt: '2026-04-12T10:00:00Z',
    updatedAt: '2026-04-12T10:00:00Z',
  },
  {
    id: 2,
    scenario: '作业批改',
    promptId: 2,
    credentialId: 'cred-2',
    model: 'gpt-4o-mini',
    status: 'active',
    remark: '作业点评与建议',
    createdAt: '2026-04-12T11:00:00Z',
    updatedAt: '2026-04-12T11:00:00Z',
  },
]

let nextBindingId = 3

export const createBinding = bindingData => {
  const binding = {
    id: nextBindingId++,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...bindingData,
  }
  bindings.push(binding)
  return binding
}

export const updateBinding = (id, bindingData) => {
  const index = bindings.findIndex(binding => binding.id === Number(id))
  if (index === -1) return null

  bindings[index] = {
    ...bindings[index],
    ...bindingData,
    updatedAt: new Date().toISOString(),
  }

  return bindings[index]
}

export const deleteBinding = id => {
  const index = bindings.findIndex(binding => binding.id === Number(id))
  if (index === -1) return false
  bindings.splice(index, 1)
  return true
}

export const findBindingById = id => bindings.find(binding => binding.id === Number(id))
