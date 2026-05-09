import { prisma } from '../db/client.js'

export async function listAiCredentials(provider) {
  return prisma.aiCredential.findMany({
    where: provider ? { provider } : undefined,
    orderBy: { createdAt: 'asc' },
    include: { models: true },
  })
}

export async function findAiCredentialById(id) {
  return prisma.aiCredential.findUnique({
    where: { id },
    include: { models: true },
  })
}

export async function upsertAiCredential(id, data) {
  return prisma.aiCredential.upsert({
    where: { id },
    update: data,
    create: { id, ...data },
    include: { models: true },
  })
}

export async function createAiCredential(data) {
  return prisma.aiCredential.create({
    data,
    include: { models: true },
  })
}

export async function updateAiCredential(id, data) {
  return prisma.aiCredential.update({
    where: { id },
    data,
    include: { models: true },
  })
}

export async function deleteAiCredential(id) {
  return prisma.aiCredential.delete({ where: { id } })
}

export async function listAiModels() {
  return prisma.aiModel.findMany({ orderBy: { createdAt: 'asc' } })
}

export async function listAiModelsByCredentialId(credentialId) {
  return prisma.aiModel.findMany({
    where: { credentialId },
    orderBy: { createdAt: 'asc' },
  })
}

export async function aiModelExists({ credentialId, name, type }) {
  const model = await prisma.aiModel.findFirst({
    where: { credentialId, name, type },
    select: { id: true },
  })
  return Boolean(model)
}

export async function createAiModel(data) {
  return prisma.aiModel.create({ data })
}

export async function updateAiModel(id, data) {
  return prisma.aiModel.update({ where: { id }, data })
}

export async function deleteAiModelsByCredentialId(credentialId) {
  const result = await prisma.aiModel.deleteMany({ where: { credentialId } })
  return result.count
}

export async function listAiPrompts(filters = {}) {
  const where = {
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.scenario ? { scenario: { contains: String(filters.scenario) } } : {}),
    ...(filters.keyword
      ? {
          OR: [
            { name: { contains: String(filters.keyword) } },
            { code: { contains: String(filters.keyword) } },
            { content: { contains: String(filters.keyword) } },
          ],
        }
      : {}),
  }

  return prisma.aiPrompt.findMany({
    where,
    orderBy: { createdAt: 'asc' },
  })
}

export async function findAiPromptById(id) {
  return prisma.aiPrompt.findUnique({ where: { id: BigInt(id) } })
}

export async function findAiPromptByCode(code) {
  return prisma.aiPrompt.findUnique({ where: { code } })
}

export async function createAiPrompt(data) {
  return prisma.aiPrompt.create({ data })
}

export async function updateAiPrompt(id, data) {
  return prisma.aiPrompt.update({ where: { id: BigInt(id) }, data })
}

export async function deleteAiPrompt(id) {
  await prisma.aiPrompt.delete({ where: { id: BigInt(id) } })
}

export async function listAiBindings(filters = {}) {
  return prisma.aiBinding.findMany({
    where: {
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.scenario ? { scenario: { contains: String(filters.scenario) } } : {}),
    },
    include: {
      credential: true,
      prompt: true,
    },
    orderBy: { createdAt: 'asc' },
  })
}

export async function findAiBindingById(id) {
  return prisma.aiBinding.findUnique({
    where: { id: BigInt(id) },
    include: { credential: true, prompt: true },
  })
}

export async function createAiBinding(data) {
  return prisma.aiBinding.create({
    data,
    include: { credential: true, prompt: true },
  })
}

export async function updateAiBinding(id, data) {
  return prisma.aiBinding.update({
    where: { id: BigInt(id) },
    data,
    include: { credential: true, prompt: true },
  })
}

export async function deleteAiBinding(id) {
  await prisma.aiBinding.delete({ where: { id: BigInt(id) } })
}

export async function listAiUsageLogs(filters = {}) {
  return prisma.aiUsageLog.findMany({
    where: {
      ...(filters.credentialId ? { credentialId: String(filters.credentialId) } : {}),
      ...(filters.status ? { status: String(filters.status) } : {}),
      ...(filters.keyword
        ? {
            OR: [
              { providerName: { contains: String(filters.keyword) } },
              { model: { contains: String(filters.keyword) } },
              { requestPreview: { contains: String(filters.keyword) } },
              { responsePreview: { contains: String(filters.keyword) } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: 'desc' },
  })
}

export async function createAiUsageLog(data) {
  return prisma.aiUsageLog.create({ data })
}
