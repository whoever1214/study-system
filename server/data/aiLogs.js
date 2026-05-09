export const aiLogs = []

let nextLogId = 1

export const createAiLog = logData => {
  const log = {
    id: nextLogId++,
    createdAt: new Date().toISOString(),
    ...logData,
  }
  aiLogs.unshift(log)
  return log
}
