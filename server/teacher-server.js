import authRouter from './routes/auth.js'
import teacherRouter from './routes/teacher.js'
import { createApp, startServer } from './createApp.js'

const app = createApp({
  name: 'teacher-api',
  frontendPort: 5054,
  registerRoutes(instance) {
    instance.use('/api/auth', authRouter)
    instance.use('/api', teacherRouter)
  },
})

const PORT = Number(process.env.PORT || 5055)

startServer({
  app,
  port: PORT,
  name: 'Teacher API Server',
})
