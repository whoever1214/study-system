import { prisma } from '../db/client.js'

const mapByKey = items => Object.fromEntries(items.map(item => [item.key, item.data]))

export async function getTeacherResources(keys) {
  const items = await prisma.teacherResource.findMany({
    where: { key: { in: keys } },
  })

  return mapByKey(items)
}

export async function getStudentResources(keys) {
  const items = await prisma.studentResource.findMany({
    where: { key: { in: keys } },
  })

  return mapByKey(items)
}

export async function updateStudentResource(key, data) {
  return prisma.studentResource.update({
    where: { key },
    data: { data },
  })
}

export async function createFeedbackRecord(data) {
  return prisma.feedbackRecord.create({
    data,
  })
}
