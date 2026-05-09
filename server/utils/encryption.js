export const isEncryptionConfigured = () => true

export const requireEncryptionKey = () => {}

export const encryptValue = value => {
  if (!value) return null
  return String(value)
}

export const decryptValue = value => {
  if (!value) return ''
  return String(value)
}
