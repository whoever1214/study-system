export const PROVIDER_DISPLAY_NAMES = {
  openai: 'OpenAI',
  anthropic: 'Anthropic',
  google: 'Google AI',
  groq: 'Groq',
  mistral: 'Mistral AI',
  deepseek: 'DeepSeek',
  xai: 'xAI (Grok)',
  openrouter: 'OpenRouter',
  voyage: 'Voyage AI',
  elevenlabs: 'ElevenLabs',
  ollama: 'Ollama',
  azure: 'Azure OpenAI',
  vertex: 'Google Vertex AI',
  openai_compatible: 'OpenAI Compatible',
}

export const ALL_PROVIDERS = Object.keys(PROVIDER_DISPLAY_NAMES)

export const PROVIDER_MODALITIES = {
  openai: ['language', 'embedding', 'text_to_speech', 'speech_to_text'],
  anthropic: ['language'],
  google: ['language', 'embedding', 'text_to_speech', 'speech_to_text'],
  groq: ['language', 'speech_to_text'],
  mistral: ['language', 'embedding'],
  deepseek: ['language'],
  xai: ['language'],
  openrouter: ['language', 'embedding'],
  voyage: ['embedding'],
  elevenlabs: ['text_to_speech', 'speech_to_text'],
  ollama: ['language', 'embedding'],
  azure: ['language', 'embedding', 'text_to_speech', 'speech_to_text'],
  vertex: ['language', 'embedding', 'text_to_speech'],
  openai_compatible: ['language', 'embedding', 'text_to_speech', 'speech_to_text'],
}

export const PROVIDER_DEFAULTS = {
  openai: { baseUrl: 'https://api.openai.com/v1' },
  anthropic: { baseUrl: 'https://api.anthropic.com/v1' },
  google: { baseUrl: 'https://generativelanguage.googleapis.com/v1beta' },
  groq: { baseUrl: 'https://api.groq.com/openai/v1' },
  mistral: { baseUrl: 'https://api.mistral.ai/v1' },
  deepseek: { baseUrl: 'https://api.deepseek.com/v1' },
  xai: { baseUrl: 'https://api.x.ai/v1' },
  openrouter: { baseUrl: 'https://openrouter.ai/api/v1' },
  voyage: { baseUrl: 'https://api.voyageai.com/v1' },
  elevenlabs: { baseUrl: 'https://api.elevenlabs.io/v1' },
  ollama: { baseUrl: 'http://localhost:11434' },
  azure: { apiVersion: '2024-02-15-preview' },
  vertex: { location: 'us-central1' },
  openai_compatible: { baseUrl: 'https://api.example.com/v1' },
}

export const PROVIDER_ENV_CONFIG = {
  openai: { required: ['OPENAI_API_KEY'] },
  anthropic: { required: ['ANTHROPIC_API_KEY'] },
  google: { requiredAny: ['GOOGLE_API_KEY', 'GEMINI_API_KEY'] },
  groq: { required: ['GROQ_API_KEY'] },
  mistral: { required: ['MISTRAL_API_KEY'] },
  deepseek: { required: ['DEEPSEEK_API_KEY'] },
  xai: { required: ['XAI_API_KEY'] },
  openrouter: { required: ['OPENROUTER_API_KEY'] },
  voyage: { required: ['VOYAGE_API_KEY'] },
  elevenlabs: { required: ['ELEVENLABS_API_KEY'] },
  ollama: { required: ['OLLAMA_API_BASE'] },
  vertex: { required: ['VERTEX_PROJECT', 'VERTEX_LOCATION'], optional: ['GOOGLE_APPLICATION_CREDENTIALS'] },
  azure: {
    required: ['AZURE_OPENAI_API_KEY', 'AZURE_OPENAI_ENDPOINT', 'AZURE_OPENAI_API_VERSION'],
    optional: ['AZURE_OPENAI_ENDPOINT_LLM', 'AZURE_OPENAI_ENDPOINT_EMBEDDING', 'AZURE_OPENAI_ENDPOINT_STT', 'AZURE_OPENAI_ENDPOINT_TTS'],
  },
  openai_compatible: { requiredAny: ['OPENAI_COMPATIBLE_BASE_URL', 'OPENAI_COMPATIBLE_API_KEY'] },
}

export const PROVIDER_TEST_MODELS = {
  openai: 'gpt-4o-mini',
  anthropic: 'claude-3-5-haiku-latest',
  google: 'gemini-1.5-flash',
  groq: 'llama-3.3-70b-versatile',
  mistral: 'mistral-small-latest',
  deepseek: 'deepseek-chat',
  xai: 'grok-2-latest',
  openrouter: 'openai/gpt-4o-mini',
  voyage: 'voyage-3-lite',
  elevenlabs: 'eleven_turbo_v2_5',
  ollama: 'llama3.1',
  openai_compatible: 'gpt-4o-mini',
}

export const PROVIDER_DISCOVERY_MODELS = {
  openai: [
    { name: 'gpt-4o', provider: 'openai', description: 'GPT-4o' },
    { name: 'gpt-4o-mini', provider: 'openai', description: 'GPT-4o Mini' },
    { name: 'text-embedding-3-large', provider: 'openai', description: 'Embedding' },
    { name: 'tts-1', provider: 'openai', description: 'TTS' },
    { name: 'whisper-1', provider: 'openai', description: 'STT' },
  ],
  anthropic: [
    { name: 'claude-3-7-sonnet-latest', provider: 'anthropic' },
    { name: 'claude-3-5-haiku-latest', provider: 'anthropic' },
  ],
  google: [
    { name: 'gemini-2.0-flash', provider: 'google' },
    { name: 'gemini-1.5-pro', provider: 'google' },
    { name: 'text-embedding-004', provider: 'google' },
  ],
  groq: [
    { name: 'llama-3.3-70b-versatile', provider: 'groq' },
    { name: 'whisper-large-v3', provider: 'groq' },
  ],
  mistral: [
    { name: 'mistral-large-latest', provider: 'mistral' },
    { name: 'mistral-embed', provider: 'mistral' },
  ],
  deepseek: [
    { name: 'deepseek-chat', provider: 'deepseek' },
    { name: 'deepseek-reasoner', provider: 'deepseek' },
  ],
  xai: [{ name: 'grok-2-latest', provider: 'xai' }],
  openrouter: [
    { name: 'openai/gpt-4o-mini', provider: 'openrouter' },
    { name: 'anthropic/claude-3.5-sonnet', provider: 'openrouter' },
  ],
  voyage: [
    { name: 'voyage-3', provider: 'voyage' },
    { name: 'voyage-3-lite', provider: 'voyage' },
  ],
  elevenlabs: [
    { name: 'eleven_turbo_v2_5', provider: 'elevenlabs' },
    { name: 'scribe_v1', provider: 'elevenlabs' },
  ],
  ollama: [
    { name: 'llama3.1', provider: 'ollama' },
    { name: 'nomic-embed-text', provider: 'ollama' },
  ],
  azure: [
    { name: 'gpt-4o', provider: 'azure' },
    { name: 'text-embedding-3-large', provider: 'azure' },
  ],
  vertex: [
    { name: 'gemini-1.5-pro', provider: 'vertex' },
    { name: 'text-embedding-004', provider: 'vertex' },
  ],
  openai_compatible: [
    { name: 'deepseek-ai/DeepSeek-V3', provider: 'openai_compatible' },
    { name: 'Qwen/Qwen2.5-72B-Instruct', provider: 'openai_compatible' },
    { name: 'gpt-4o-mini', provider: 'openai_compatible' },
  ],
}

export const getDefaultModalities = provider => PROVIDER_MODALITIES[provider] || ['language']

export const getProviderDefaultConfig = provider => PROVIDER_DEFAULTS[provider] || {}

export const getProviderDiscoveredModels = provider => PROVIDER_DISCOVERY_MODELS[provider] || []

export const isEnvConfigured = provider => {
  const config = PROVIDER_ENV_CONFIG[provider]
  if (!config) return false
  if (config.requiredAny) {
    return config.requiredAny.some(key => Boolean(process.env[key]?.trim()))
  }
  if (config.required) {
    return config.required.every(key => Boolean(process.env[key]?.trim()))
  }
  return false
}
