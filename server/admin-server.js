import authRouter from './routes/auth.js'
import userRouter from './routes/users.js'
import roleRouter from './routes/roles.js'
import menuRouter from './routes/menus.js'
import permissionRouter from './routes/permissions.js'
import dashboardRouter from './routes/dashboard.js'
import aiCredentialRouter from './routes/ai/credentials.js'
import aiChatRouter from './routes/ai/chat.js'
import aiPromptRouter from './routes/ai/prompts.js'
import aiBindingRouter from './routes/ai/bindings.js'
import aiMonitorRouter from './routes/ai/monitor.js'
import aiLogRouter from './routes/ai/logs.js'
import { createApp, startServer } from './createApp.js'

const app = createApp({
  name: 'admin-api',
  frontendPort: 5050,
  registerRoutes(instance) {
    instance.use('/api/admin/auth', authRouter)
    instance.use('/api/admin/users', userRouter)
    instance.use('/api/admin/roles', roleRouter)
    instance.use('/api/admin/menus', menuRouter)
    instance.use('/api/admin/permissions', permissionRouter)
    instance.use('/api/admin/dashboard', dashboardRouter)
    instance.use('/api/admin/ai/credentials', aiCredentialRouter)
    instance.use('/api/admin/ai/prompts', aiPromptRouter)
    instance.use('/api/admin/ai/bindings', aiBindingRouter)
    instance.use('/api/admin/ai/monitor', aiMonitorRouter)
    instance.use('/api/admin/ai/logs', aiLogRouter)
    instance.use('/api/admin/ai/chat', aiChatRouter)
  },
})

const PORT = Number(process.env.PORT || 5051)

startServer({
  app,
  port: PORT,
  name: 'Admin API Server',
})
