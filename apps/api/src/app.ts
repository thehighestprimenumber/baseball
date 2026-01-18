import fs from 'node:fs'
import path from 'node:path'
import cors from 'cors'
import express from 'express'
import { pinoHttp } from 'pino-http'
import swaggerUi from 'swagger-ui-express'
import type { AppConfig } from './config.js'
import { pool } from './db/pool.js'
import { logger } from './logger.js'
import { clientIdMiddleware } from './middleware/clientId.js'
import { errorHandler, notFound } from './middleware/errors.js'
import { PlayerRepo } from './repositories/playerRepo.js'
import { PlayerService } from './services/playerService.js'
import { generatePlayerDescription } from './services/githubModels.js'
import { playersRouter } from './routes/players.js'

export function createApp(config: AppConfig) {
  const app = express()

  app.use(pinoHttp({ logger }))
  app.use(clientIdMiddleware)
  app.use(express.json({ limit: '1mb' }))
  app.use(
    cors({
      origin: config.CORS_ORIGIN || true,
    }),
  )

  app.get('/health', (_req, res) => res.json({ ok: true }))

  // OpenAPI docs (lean: static JSON)
  const openapiPath = path.resolve(process.cwd(), 'openapi.json')
  const openapi = JSON.parse(fs.readFileSync(openapiPath, 'utf8'))
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi))

  const repo = new PlayerRepo(pool)
  const service = new PlayerService(repo, generatePlayerDescription)
  app.use('/api/players', playersRouter(service))

  app.use(notFound)
  app.use(errorHandler)

  return app
}

