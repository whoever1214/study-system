import { decryptValue, encryptValue } from '../utils/encryption.js'
import {
  ALL_PROVIDERS,
  PROVIDER_DISPLAY_NAMES,
  getDefaultModalities,
  getProviderDefaultConfig,
} from '../utils/aiCatalog.js'

export const credentials = []

let nextCredentialId = 1

export const findCredentialById = id => credentials.find(item => item.id === id)

export const getCredentialsByProvider = provider => credentials.filter(item => item.provider === provider)

export const getAllCredentials = () => [...credentials]

export const createCredential = data => {
  const credential = {
    id: `cred-${nextCredentialId++}`,
    name: data.name,
    provider: data.provider,
    modalities: data.modalities?.length ? [...data.modalities] : getDefaultModalities(data.provider),
    apiKeyEncrypted: data.apiKey ? encryptValue(data.apiKey) : null,
    baseUrl: data.baseUrl ?? null,
    endpoint: data.endpoint ?? null,
    apiVersion: data.apiVersion ?? null,
    endpointLlm: data.endpointLlm ?? null,
    endpointEmbedding: data.endpointEmbedding ?? null,
    endpointStt: data.endpointStt ?? null,
    endpointTts: data.endpointTts ?? null,
    project: data.project ?? null,
    location: data.location ?? null,
    credentialsPath: data.credentialsPath ?? null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }

  credentials.push(credential)
  return credential
}

export const updateCredential = (id, data) => {
  const index = credentials.findIndex(item => item.id === id)
  if (index === -1) return null

  credentials[index] = {
    ...credentials[index],
    ...(data.name !== undefined ? { name: data.name } : {}),
    ...(data.modalities !== undefined ? { modalities: [...data.modalities] } : {}),
    ...(data.baseUrl !== undefined ? { baseUrl: data.baseUrl || null } : {}),
    ...(data.endpoint !== undefined ? { endpoint: data.endpoint || null } : {}),
    ...(data.apiVersion !== undefined ? { apiVersion: data.apiVersion || null } : {}),
    ...(data.endpointLlm !== undefined ? { endpointLlm: data.endpointLlm || null } : {}),
    ...(data.endpointEmbedding !== undefined ? { endpointEmbedding: data.endpointEmbedding || null } : {}),
    ...(data.endpointStt !== undefined ? { endpointStt: data.endpointStt || null } : {}),
    ...(data.endpointTts !== undefined ? { endpointTts: data.endpointTts || null } : {}),
    ...(data.project !== undefined ? { project: data.project || null } : {}),
    ...(data.location !== undefined ? { location: data.location || null } : {}),
    ...(data.credentialsPath !== undefined ? { credentialsPath: data.credentialsPath || null } : {}),
    ...(data.apiKey !== undefined ? { apiKeyEncrypted: data.apiKey ? encryptValue(data.apiKey) : null } : {}),
    updatedAt: new Date().toISOString(),
  }

  return credentials[index]
}

export const deleteCredential = id => {
  const index = credentials.findIndex(item => item.id === id)
  if (index === -1) return false
  credentials.splice(index, 1)
  return true
}

export const serializeCredential = (credential, { includeApiKey = false, modelCount = 0 } = {}) => {
  if (!credential) return null

  let apiKey = undefined
  if (includeApiKey && credential.apiKeyEncrypted) {
    try {
      apiKey = decryptValue(credential.apiKeyEncrypted)
    } catch {
      apiKey = undefined
    }
  }

  return {
    id: credential.id,
    name: credential.name,
    provider: credential.provider,
    providerLabel: PROVIDER_DISPLAY_NAMES[credential.provider] || credential.provider,
    modalities: credential.modalities,
    baseUrl: credential.baseUrl,
    endpoint: credential.endpoint,
    apiVersion: credential.apiVersion,
    endpointLlm: credential.endpointLlm,
    endpointEmbedding: credential.endpointEmbedding,
    endpointStt: credential.endpointStt,
    endpointTts: credential.endpointTts,
    project: credential.project,
    location: credential.location,
    credentialsPath: credential.credentialsPath,
    hasApiKey: Boolean(credential.apiKeyEncrypted),
    apiKey,
    createdAt: credential.createdAt,
    updatedAt: credential.updatedAt,
    modelCount,
  }
}

export const credentialToRuntimeConfig = credential => ({
  provider: credential.provider,
  name: credential.name,
  apiKey: credential.apiKeyEncrypted ? decryptValue(credential.apiKeyEncrypted) : '',
  baseUrl: credential.baseUrl || getProviderDefaultConfig(credential.provider).baseUrl || '',
  endpoint: credential.endpoint || '',
  apiVersion: credential.apiVersion || '',
  endpointLlm: credential.endpointLlm || '',
  endpointEmbedding: credential.endpointEmbedding || '',
  endpointStt: credential.endpointStt || '',
  endpointTts: credential.endpointTts || '',
  project: credential.project || '',
  location: credential.location || '',
  credentialsPath: credential.credentialsPath || '',
})

export const createCredentialFromProviderRecord = provider => createCredential({
  name: provider.name,
  provider: provider.type === 'openai-compatible' ? 'openai_compatible' : provider.type,
  modalities: getDefaultModalities(provider.type === 'openai-compatible' ? 'openai_compatible' : provider.type),
  apiKey: provider.apiKey || '',
  baseUrl: provider.baseUrl || null,
})

export const buildCredentialProviderSummary = provider => {
  const providerCredentials = getCredentialsByProvider(provider)
  return {
    provider,
    label: PROVIDER_DISPLAY_NAMES[provider] || provider,
    configured: providerCredentials.length > 0,
    credentialCount: providerCredentials.length,
    modalities: getDefaultModalities(provider),
  }
}

export const listCredentialProviders = () => ALL_PROVIDERS.map(buildCredentialProviderSummary)
