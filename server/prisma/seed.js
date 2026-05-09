import bcrypt from 'bcryptjs'
import { PrismaClient, UserStatus, AuditActionStatus } from '@prisma/client'
import {
  teacherProfiles,
  classActivityData,
  examFilterOptions,
  examListData,
  examGradingData,
  practiceListData,
  practiceMonthlyData,
  schoolPaperListData,
  homeworkReportData,
  homeworkPublishData,
  homeworkFilterOptions,
} from '../fixtures/teacherSeedFixtures.js'
import { buildStudentSeedResources } from '../fixtures/studentSeedFixtures.js'
import { getSeedAiCredentials } from '../seed-sources/aiCredentials.js'
import { seedAiModels } from '../seed-sources/aiModels.js'
import { seedAiPrompts } from '../seed-sources/aiPrompts.js'
import { seedAiBindings } from '../seed-sources/aiBindings.js'
import { seedAiLogs } from '../seed-sources/aiLogs.js'
import { seedMenus as seedMenuRecords } from '../seed-sources/menus.js'

const AI_CREDENTIALS = getSeedAiCredentials()

const prisma = new PrismaClient()

const PERMISSIONS = [
  { code: 'dashboard:view', name: '查看控制台', module: 'dashboard' },
  { code: 'user:read', name: '查看用户', module: 'system' },
  { code: 'user:write', name: '编辑用户', module: 'system' },
  { code: 'role:read', name: '查看角色', module: 'system' },
  { code: 'role:write', name: '编辑角色', module: 'system' },
  { code: 'menu:read', name: '查看菜单', module: 'system' },
  { code: 'menu:write', name: '编辑菜单', module: 'system' },
  { code: 'exam:manage', name: '管理考试', module: 'academic' },
  { code: 'homework:manage', name: '管理作业', module: 'academic' },
  { code: 'paper:read', name: '查看试卷', module: 'learning' },
  { code: 'homework:read', name: '查看作业', module: 'learning' },
  { code: 'ai:provider:read', name: '查看供应商', module: 'ai' },
  { code: 'ai:provider:manage', name: '管理供应商', module: 'ai' },
  { code: 'ai:chat:test', name: '执行 AI 测试', module: 'ai' },
  { code: 'ai:prompt:read', name: '查看 Prompt 模板', module: 'ai' },
  { code: 'ai:prompt:manage', name: '管理 Prompt 模板', module: 'ai' },
  { code: 'ai:binding:read', name: '查看场景绑定', module: 'ai' },
  { code: 'ai:binding:manage', name: '管理场景绑定', module: 'ai' },
  { code: 'ai:monitor:view', name: '查看监控概览', module: 'ai' },
  { code: 'ai:log:view', name: '查看调用日志', module: 'ai' },
]

const ROLES = [
  {
    code: 'super_admin',
    name: '超级管理员',
    description: '拥有所有权限',
    permissions: PERMISSIONS.map(item => item.code),
  },
  {
    code: 'teacher',
    name: '教师',
    description: '教学管理权限',
    permissions: ['dashboard:view', 'user:read', 'exam:manage', 'homework:manage'],
  },
  {
    code: 'student',
    name: '学生',
    description: '学习权限',
    permissions: ['paper:read', 'homework:read'],
  },
  {
    code: 'ai_operator',
    name: 'AI运营',
    description: 'AI服务配置权限',
    permissions: ['ai:provider:read', 'ai:provider:manage', 'ai:prompt:read', 'ai:prompt:manage', 'ai:binding:read', 'ai:binding:manage', 'ai:monitor:view', 'ai:log:view', 'ai:chat:test'],
  },
]

const USERS = [
  {
    username: 'admin',
    password: 'admin123',
    name: '超级管理员',
    email: 'admin@example.com',
    phone: '13800138000',
    roles: ['super_admin'],
  },
  {
    username: 'teacher001',
    password: '123456',
    name: '张老师',
    email: 'zhang@example.com',
    phone: '13800138001',
    roles: ['teacher'],
    teacherProfile: {
      school: '市第一中学',
      grade: '高三',
      subject: '数学',
      className: '高三(1)班',
    },
  },
  {
    username: 'teacher002',
    password: '123456',
    name: '李老师',
    email: 'li@example.com',
    phone: '13800138002',
    roles: ['teacher'],
    teacherProfile: {
      school: '市第一中学',
      grade: '高三',
      subject: '数学',
      className: '高三(2)班',
    },
  },
  {
    username: 'student001',
    password: '123456',
    name: '王小明',
    email: 'wang@example.com',
    phone: '13800138003',
    roles: ['student'],
    studentProfile: {
      school: '市第一中学',
      grade: '高三',
      className: '高三(1)班',
    },
  },
]

async function seedPermissions() {
  for (const permission of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { code: permission.code },
      update: {
        name: permission.name,
        module: permission.module,
      },
      create: permission,
    })
  }
}

async function seedRoles() {
  for (const role of ROLES) {
    const upsertedRole = await prisma.role.upsert({
      where: { code: role.code },
      update: {
        name: role.name,
        description: role.description,
      },
      create: {
        code: role.code,
        name: role.name,
        description: role.description,
      },
    })

    await prisma.rolePermission.deleteMany({
      where: { roleId: upsertedRole.id },
    })

    const permissions = await prisma.permission.findMany({
      where: { code: { in: role.permissions } },
      select: { id: true },
    })

    if (permissions.length > 0) {
      await prisma.rolePermission.createMany({
        data: permissions.map(permission => ({
          roleId: upsertedRole.id,
          permissionId: permission.id,
        })),
        skipDuplicates: true,
      })
    }
  }
}

async function seedUsers() {
  for (const item of USERS) {
    const passwordHash = bcrypt.hashSync(item.password, 10)
    const user = await prisma.user.upsert({
      where: { username: item.username },
      update: {
        name: item.name,
        email: item.email,
        phone: item.phone,
        passwordHash,
        status: UserStatus.ACTIVE,
      },
      create: {
        username: item.username,
        passwordHash,
        name: item.name,
        email: item.email,
        phone: item.phone,
        status: UserStatus.ACTIVE,
      },
    })

    await prisma.userRole.deleteMany({ where: { userId: user.id } })

    const roles = await prisma.role.findMany({
      where: { code: { in: item.roles } },
      select: { id: true },
    })

    if (roles.length > 0) {
      await prisma.userRole.createMany({
        data: roles.map(role => ({
          userId: user.id,
          roleId: role.id,
        })),
        skipDuplicates: true,
      })
    }

    if (item.teacherProfile) {
      await prisma.teacherProfile.upsert({
        where: { userId: user.id },
        update: item.teacherProfile,
        create: {
          userId: user.id,
          ...item.teacherProfile,
        },
      })
    }

    if (item.studentProfile) {
      await prisma.studentProfile.upsert({
        where: { userId: user.id },
        update: item.studentProfile,
        create: {
          userId: user.id,
          ...item.studentProfile,
        },
      })
    }
  }
}

async function seedAuditBootstrap() {
  const adminUser = await prisma.user.findUnique({ where: { username: 'admin' } })
  if (!adminUser) {
    return
  }

  const existing = await prisma.auditLog.findFirst({
    where: { action: 'system.seed.bootstrap' },
    select: { id: true },
  })

  if (existing) {
    return
  }

  await prisma.auditLog.create({
    data: {
      actorUserId: adminUser.id,
      action: 'system.seed.bootstrap',
      targetType: 'system',
      targetId: 'initial-seed',
      status: AuditActionStatus.SUCCESS,
      detail: {
        seededUsers: USERS.map(item => item.username),
        seededRoles: ROLES.map(item => item.code),
      },
    },
  })
}

async function upsertTeacherResources() {
  const resources = {
    teacherProfiles,
    classActivityData,
    examFilterOptions,
    examListData,
    examGradingData,
    practiceListData,
    practiceMonthlyData,
    schoolPaperListData,
    homeworkReportData,
    homeworkPublishData,
    homeworkFilterOptions,
  }

  for (const [key, data] of Object.entries(resources)) {
    await prisma.teacherResource.upsert({
      where: { key },
      update: { data },
      create: { key, data },
    })
  }
}

async function upsertStudentResources() {
  const resources = buildStudentSeedResources()

  for (const [key, data] of Object.entries(resources)) {
    await prisma.studentResource.upsert({
      where: { key },
      update: { data },
      create: { key, data },
    })
  }
}

async function seedAiDomain() {
  for (const credential of AI_CREDENTIALS) {
    await prisma.aiCredential.upsert({
      where: { id: credential.id },
      update: {
        name: credential.name,
        provider: credential.provider,
        modalities: credential.modalities,
        apiKeyEncrypted: credential.apiKeyEncrypted,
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
      },
      create: {
        id: credential.id,
        name: credential.name,
        provider: credential.provider,
        modalities: credential.modalities,
        apiKeyEncrypted: credential.apiKeyEncrypted,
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
      },
    })
  }

  for (const model of seedAiModels) {
    await prisma.aiModel.upsert({
      where: { id: model.id },
      update: {
        name: model.name,
        provider: model.provider,
        type: model.type,
        credentialId: model.credentialId,
      },
      create: {
        id: model.id,
        name: model.name,
        provider: model.provider,
        type: model.type,
        credentialId: model.credentialId,
      },
    })
  }

  for (const prompt of seedAiPrompts) {
    await prisma.aiPrompt.upsert({
      where: { code: prompt.code },
      update: {
        name: prompt.name,
        scenario: prompt.scenario,
        content: prompt.content,
        status: prompt.status,
      },
      create: {
        id: BigInt(prompt.id),
        name: prompt.name,
        code: prompt.code,
        scenario: prompt.scenario,
        content: prompt.content,
        status: prompt.status,
      },
    })
  }

  for (const binding of seedAiBindings) {
    await prisma.aiBinding.upsert({
      where: { id: BigInt(binding.id) },
      update: {
        scenario: binding.scenario,
        promptId: BigInt(binding.promptId),
        credentialId: binding.credentialId,
        model: binding.model,
        status: binding.status,
        remark: binding.remark,
      },
      create: {
        id: BigInt(binding.id),
        scenario: binding.scenario,
        promptId: BigInt(binding.promptId),
        credentialId: binding.credentialId,
        model: binding.model,
        status: binding.status,
        remark: binding.remark,
      },
    })
  }

  for (const log of seedAiLogs) {
    await prisma.aiUsageLog.upsert({
      where: { id: BigInt(log.id) },
      update: {
        credentialId: log.credentialId || null,
        credentialName: log.credentialName || null,
        provider: log.provider,
        providerName: log.providerName,
        model: log.model,
        scenario: log.scenario,
        promptId: log.promptId ? BigInt(log.promptId) : null,
        status: log.status,
        latency: log.latency || 0,
        promptTokens: log.promptTokens || 0,
        completionTokens: log.completionTokens || 0,
        totalTokens: log.totalTokens || 0,
        cost: log.cost || 0,
        requestPreview: log.requestPreview || null,
        responsePreview: log.responsePreview || null,
      },
      create: {
        id: BigInt(log.id),
        credentialId: log.credentialId || null,
        credentialName: log.credentialName || null,
        provider: log.provider,
        providerName: log.providerName,
        model: log.model,
        scenario: log.scenario,
        promptId: log.promptId ? BigInt(log.promptId) : null,
        status: log.status,
        latency: log.latency || 0,
        promptTokens: log.promptTokens || 0,
        completionTokens: log.completionTokens || 0,
        totalTokens: log.totalTokens || 0,
        cost: log.cost || 0,
        requestPreview: log.requestPreview || null,
        responsePreview: log.responsePreview || null,
      },
    })
  }
}

async function seedMenus() {
  for (const menu of seedMenuRecords) {
    await prisma.menu.upsert({
      where: { id: BigInt(menu.id) },
      update: {
        name: menu.name,
        path: menu.path,
        icon: menu.icon,
        parentId: menu.parentId != null ? BigInt(menu.parentId) : null,
        order: menu.order,
        permissionCode: menu.permission || null,
      },
      create: {
        id: BigInt(menu.id),
        name: menu.name,
        path: menu.path,
        icon: menu.icon,
        parentId: menu.parentId != null ? BigInt(menu.parentId) : null,
        order: menu.order,
        permissionCode: menu.permission || null,
      },
    })
  }
}

async function seedTeacherDomain() {
  console.log('Seeding teacher domain data...')

  // Exams
  const examData = [
    { name: '第一周数学测验', category: '周考', subject: '数学', className: '高三(1)班', examTime: new Date('2026-03-10T14:00'), status: '已结束' },
    { name: '第二周数学测验', category: '周考', subject: '数学', className: '高三(2)班', examTime: new Date('2026-03-15T14:00'), status: '已结束' },
    { name: '三角函数专题测试', category: '月考', subject: '数学', className: '高三(1)班', examTime: new Date('2026-02-20T09:00'), status: '已结束' },
    { name: '高三上学期第二次月考', category: '月考', subject: '数学', className: '高三(1)班', examTime: new Date('2026-03-18T09:00'), status: '已结束' },
    { name: '期中考试', category: '期中', subject: '数学', className: '高三(1)班', examTime: new Date('2026-04-15T09:00'), status: '阅卷进行中' },
    { name: '函数与导数综合测试', category: '月考', subject: '数学', className: '高三(2)班', examTime: new Date('2026-03-25T09:00'), status: '已结束' },
  ]
  for (const e of examData) {
    await prisma.exam.upsert({
      where: { id: 0 },
      create: e,
      update: {},
    })
  }

  const midtermExam = await prisma.exam.findFirst({
    where: {
      name: '期中考试',
      category: '期中',
      subject: '数学',
      className: '高三(1)班',
    },
    orderBy: { id: 'asc' },
  })

  if (midtermExam) {
    const paperName = `${midtermExam.name} - 数学卷`
    let paper = await prisma.paper.findFirst({
      where: {
        examId: midtermExam.id,
        name: paperName,
      },
    })

    if (!paper) {
      paper = await prisma.paper.create({
        data: {
          examId: midtermExam.id,
          name: paperName,
          totalScore: 100,
        },
      })
    } else {
      paper = await prisma.paper.update({
        where: { id: paper.id },
        data: { totalScore: 100 },
      })
    }

    await prisma.question.deleteMany({
      where: { paperId: paper.id },
    })

    await prisma.question.createMany({
      data: [
        { paperId: paper.id, no: 1, type: '选择题', topic: '集合运算', score: 8 },
        { paperId: paper.id, no: 2, type: '选择题', topic: '函数性质', score: 8 },
        { paperId: paper.id, no: 3, type: '选择题', topic: '数列', score: 8 },
        { paperId: paper.id, no: 4, type: '填空题', topic: '立体几何', score: 12 },
        { paperId: paper.id, no: 5, type: '解答题', topic: '解析几何', score: 32 },
        { paperId: paper.id, no: 6, type: '解答题', topic: '导数应用', score: 32 },
      ],
    })
  }

  // Homeworks
  const homeworkData = [
    { name: '课后作业 - 三角函数', grade: '高三', creator: '张老师', subject: '数学', type: '课后作业', status: '已结束', publishTime: new Date('2026-03-10T10:00') },
    { name: '课后作业 - 概率统计', grade: '高三', creator: '张老师', subject: '数学', type: '课后作业', status: '已发布', publishTime: new Date('2026-03-12T10:00') },
    { name: '校本作业 - 导数专题', grade: '高三', creator: '张老师', subject: '数学', type: '校本作业', status: '待发布', publishTime: new Date('2026-03-14T10:00') },
    { name: '课后作业 - 数列求和', grade: '高三', creator: '李老师', subject: '数学', type: '课后作业', status: '已结束', publishTime: new Date('2026-03-08T10:00') },
  ]
  for (const h of homeworkData) {
    await prisma.homework.upsert({
      where: { id: 0 },
      create: h,
      update: {},
    })
  }

  // Practices
  const practiceData = [
    { name: '第一周数学测验', publishTime: new Date('2026-03-10T14:30'), submitCount: 45, totalCount: 50, completion: 90 },
    { name: '第二周数学测验', publishTime: new Date('2026-03-15T14:30'), submitCount: 48, totalCount: 50, completion: 96 },
    { name: '函数图像练习', publishTime: new Date('2026-03-05T10:00'), submitCount: 42, totalCount: 50, completion: 84 },
    { name: '数列基础练习', publishTime: new Date('2026-02-25T10:00'), submitCount: 40, totalCount: 50, completion: 80 },
  ]
  for (const p of practiceData) {
    await prisma.practice.upsert({
      where: { id: 0 },
      create: p,
      update: {},
    })
  }

  // SchoolPapers
  const schoolPaperData = [
    { name: '校本卷 - 函数专题', publishTime: new Date('2026-03-05T10:00'), submitCount: 48, totalCount: 50, completion: 96 },
    { name: '校本卷 - 几何专题', publishTime: new Date('2026-03-01T10:00'), submitCount: 45, totalCount: 50, completion: 90 },
  ]
  for (const s of schoolPaperData) {
    await prisma.schoolPaper.upsert({
      where: { id: 0 },
      create: s,
      update: {},
    })
  }

  console.log('Teacher domain data seeded.')
}

async function main() {
  await seedPermissions()
  await seedRoles()
  await seedUsers()
  await seedMenus()
  await upsertTeacherResources()
  await upsertStudentResources()
  await seedAiDomain()
  await seedAuditBootstrap()
  await seedTeacherDomain()
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async error => {
    console.error('Prisma seed failed:', error)
    await prisma.$disconnect()
    process.exit(1)
  })
