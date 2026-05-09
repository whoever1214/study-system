import { encryptValue } from '../utils/encryption.js'
import { credentials } from '../data/credentials.js'

const defaultCredentials = [
  {
    id: 'cred-1',
    name: 'DeepSeek 默认配置',
    provider: 'openai_compatible',
    modalities: ['language'],
    apiKeyEncrypted: encryptValue('seed-deepseek-key'),
    baseUrl: 'https://api.deepseek.com/v1',
    endpoint: null,
    apiVersion: null,
    endpointLlm: null,
    endpointEmbedding: null,
    endpointStt: null,
    endpointTts: null,
    project: null,
    location: null,
    credentialsPath: null,
  },
  {
    id: 'cred-2',
    name: 'OpenAI 默认配置',
    provider: 'openai',
    modalities: ['language'],
    apiKeyEncrypted: encryptValue('seed-openai-key'),
    baseUrl: 'https://api.openai.com/v1',
    endpoint: null,
    apiVersion: null,
    endpointLlm: null,
    endpointEmbedding: null,
    endpointStt: null,
    endpointTts: null,
    project: null,
    location: null,
    credentialsPath: null,
  },
]

export function getSeedAiCredentials() {
  return credentials.length ? credentials : defaultCredentials
}
