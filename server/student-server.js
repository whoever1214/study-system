import authRouter from './routes/auth.js'
import studentRouter from './routes/student.js'
import { createApp, startServer } from './createApp.js'

const app = createApp({
  name: 'student-api',
  frontendPort: 5052,
  registerRoutes(instance) {
    instance.use('/api/auth', authRouter)
    instance.use('/api/student', studentRouter)
  },
})

const PORT = Number(process.env.PORT || 5053)

startServer({
  app,
  port: PORT,
  name: 'Student API Server',
})
