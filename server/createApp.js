import express from 'express'
import cors from 'cors'

const DEFAULT_ALLOWED_ORIGINS = [
  'http://localhost:5050',
  'http://127.0.0.1:5050',
  'http://localhost:5052',
  'http://127.0.0.1:5052',
  'http://localhost:5054',
  'http://127.0.0.1:5054',
]

const buildCorsOptions = (allowedOrigins) => ({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true)
      return
    }

    callback(new Error(`CORS blocked for origin: ${origin}`))
  }
})

export function createApp({
  name,
  frontendPort,
  healthPath = '/api/health',
  allowedOrigins = DEFAULT_ALLOWED_ORIGINS,
  registerRoutes,
}) {
  const app = express()

  app.use(cors(buildCorsOptions(allowedOrigins)))
  app.use(express.json())

  app.use((req, _res, next) => {
    console.log(`${new Date().toISOString()} [${name}] ${req.method} ${req.url}`)
    next()
  })

  app.get(healthPath, (_req, res) => {
    res.json({
      code: 200,
      message: 'OK',
      data: {
        status: 'healthy',
        service: name,
        frontendOrigin: `http://localhost:${frontendPort}`,
      }
    })
  })

  registerRoutes(app)

  app.use((err, _req, res, _next) => {
    console.error(`[${name}] Error:`, err)
    res.status(500).json({ code: 500, message: '服务器内部错误' })
  })

  return app
}

export function startServer({ app, port, name, host = '127.0.0.1', healthPath = '/api/health' }) {
  const server = app.listen(port, host, () => {
    console.log(`${name} running on http://${host}:${port}`)
    console.log(`Health check: http://${host}:${port}${healthPath}`)
  })

  server.on('error', error => {
    if (error.code === 'EADDRINUSE') {
      console.error(`${name} failed to start: port ${port} is already in use`)
      process.exit(1)
    }

    console.error(`${name} failed to start:`, error)
    process.exit(1)
  })
}
