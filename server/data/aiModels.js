export const aiModels = [
  {
    id: 'model-1',
    name: 'deepseek-ai/DeepSeek-V3',
    provider: 'openai_compatible',
    type: 'language',
    credentialId: 'cred-1',
    createdAt: '2026-04-12T10:00:00Z',
    updatedAt: '2026-04-12T10:00:00Z',
  },
  {
    id: 'model-2',
    name: 'gpt-4o-mini',
    provider: 'openai',
    type: 'language',
    credentialId: 'cred-2',
    createdAt: '2026-04-12T11:00:00Z',
    updatedAt: '2026-04-12T11:00:00Z',
  },
]

let nextModelId = 3

export const listModels = () => [...aiModels]

export const findModelById = id => aiModels.find(model => model.id === id)

export const getModelsByCredentialId = credentialId => aiModels.filter(model => model.credentialId === credentialId)

export const getModelsByProvider = provider => aiModels.filter(model => model.provider === provider)

export const createModel = modelData => {
  const model = {
    id: `model-${nextModelId++}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...modelData,
  }
  aiModels.push(model)
  return model
}

export const updateModel = (id, modelData) => {
  const index = aiModels.findIndex(model => model.id === id)
  if (index === -1) return null

  aiModels[index] = {
    ...aiModels[index],
    ...modelData,
    updatedAt: new Date().toISOString(),
  }

  return aiModels[index]
}

export const deleteModel = id => {
  const index = aiModels.findIndex(model => model.id === id)
  if (index === -1) return false
  aiModels.splice(index, 1)
  return true
}

export const deleteModelsByCredentialId = credentialId => {
  let deleted = 0
  for (let index = aiModels.length - 1; index >= 0; index -= 1) {
    if (aiModels[index].credentialId === credentialId) {
      aiModels.splice(index, 1)
      deleted += 1
    }
  }
  return deleted
}

export const modelExists = ({ credentialId, name, type }) => aiModels.some(
  model => model.credentialId === credentialId && model.name === name && model.type === type
)
