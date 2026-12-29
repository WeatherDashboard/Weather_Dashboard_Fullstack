import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import cors from 'cors'
import express from 'express'
import { HttpError } from './lib/httpError.js'
import { errorHandler } from './middleware/errorHandler.js'
import { notFound } from './middleware/notFound.js'
import { groupsRouter } from './routes/groups.js'
import { healthRouter } from './routes/health.js'
import { locationsRouter } from './routes/locations.js'
import { preferencesRouter } from './routes/preferences.js'
import { weatherRouter } from './routes/weather.js'

const clientDist = fileURLToPath(new URL('../../client/dist', import.meta.url))

function readAllowedOrigins() {
  return (process.env.CLIENT_ORIGIN ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
}

export function createApp() {
  const app = express()
  const allowedOrigins = readAllowedOrigins()

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true)
        } else {
          callback(new HttpError(403, 'Origin not allowed'))
        }
      },
      credentials: true,
    }),
  )
  app.use(express.json())

  app.use('/api/health', healthRouter)
  app.use('/api/groups', groupsRouter)
  app.use('/api/locations', locationsRouter)
  app.use('/api/preferences', preferencesRouter)
  app.use('/api/weather', weatherRouter)
  app.use('/api', notFound)

  if (existsSync(clientDist)) {
    app.use(express.static(clientDist))
    app.get('/{*splat}', (req, res) => {
      res.sendFile('index.html', { root: clientDist })
    })
  }

  app.use(notFound)
  app.use(errorHandler)

  return app
}
