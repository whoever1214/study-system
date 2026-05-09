export function formatTokens(tokens: number): string {
  if (tokens < 1000) return String(tokens)
  if (tokens < 1000000) return `${(tokens / 1000).toFixed(1)}K`
  return `${(tokens / 1000000).toFixed(1)}M`
}

export function formatLatency(ms: number): string {
  if (ms < 1000) return `${ms}ms`
  return `${(ms / 1000).toFixed(1)}s`
}

export function formatCost(cny: number): string {
  return `¥${cny.toFixed(4)}`
}

export function estimateCost(promptTokens: number, completionTokens: number, pricePerMTokens: number = 0.1): number {
  return (promptTokens + completionTokens) * pricePerMTokens / 1000000
}
