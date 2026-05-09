export const defaultModels = {
  defaultChatModel: 'model-1',
  defaultTransformationModel: 'model-2',
  largeContextModel: 'model-1',
  defaultTextToSpeechModel: null,
  defaultSpeechToTextModel: null,
  defaultEmbeddingModel: null,
  defaultToolsModel: 'model-2',
}

export const getDefaultModels = () => ({ ...defaultModels })

export const updateDefaultModels = payload => {
  Object.keys(payload).forEach(key => {
    if (Object.prototype.hasOwnProperty.call(defaultModels, key)) {
      defaultModels[key] = payload[key] || null
    }
  })
  return getDefaultModels()
}
