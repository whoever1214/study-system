import { readJsonCache, writeJsonCache } from '../cache/redisClient.js'
import { prisma } from '../db/client.js'

const DASHBOARD_CACHE_KEY = 'dashboard:overview'
const DASHBOARD_CACHE_TTL_SECONDS = 60

const isToday = date => {
  const current = new Date()
  return date.getFullYear() === current.getFullYear() && date.getMonth() === current.getMonth() && date.getDate() === current.getDate()
}

export async function getDashboardOverview() {
  const cached = await readJsonCache(DASHBOARD_CACHE_KEY)
  if (cached) {
    return cached
  }

  const [
    totalUsers,
    activeUsers,
    credentials,
    activePrompts,
    totalPrompts,
    activeBindings,
    logs,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { status: 'ACTIVE' } }),
    prisma.aiCredential.count(),
    prisma.aiPrompt.count({ where: { status: 'active' } }),
    prisma.aiPrompt.count(),
    prisma.aiBinding.count({ where: { status: 'active' } }),
    prisma.aiUsageLog.findMany({ orderBy: { createdAt: 'desc' }, take: 200 }),
  ])

  const todayLogs = logs.filter(log => isToday(log.createdAt))
  const successLogs = todayLogs.filter(log => log.status === 'success')
  const totalTokens = todayLogs.reduce((sum, log) => sum + (log.totalTokens || 0), 0)
  const totalCost = todayLogs.reduce((sum, log) => sum + Number(log.cost || 0), 0)

  const overview = {
    stats: {
      totalUsers,
      activeUsers,
      totalProviders: credentials,
      activeProviders: credentials,
      totalPrompts,
      activePrompts,
      activeBindings,
    },
    aiStats: {
      todayRequests: todayLogs.length,
      todayTokens: totalTokens,
      todayCost: Number(totalCost.toFixed(2)),
      successRate: todayLogs.length ? Number(((successLogs.length / todayLogs.length) * 100).toFixed(1)) : 100,
    },
    health: {
      api: 'healthy',
      database: 'healthy',
      providers: credentials > 0 ? 'healthy' : 'warning',
    },
    quickLinks: [
      { label: '用户管理', path: '/admin/system/user' },
      { label: 'Prompt 模板', path: '/admin/ai/prompt' },
      { label: '场景绑定', path: '/admin/ai/binding' },
      { label: 'AI 监控', path: '/admin/ai/monitor' },
    ],
  }

  await writeJsonCache(DASHBOARD_CACHE_KEY, overview, DASHBOARD_CACHE_TTL_SECONDS)
  return overview
}
