import path from 'node:path'
import cookieParser from 'cookie-parser'
import express from 'express'

import api from './api/index.ts'
import { config } from './config.ts'
import { closeActivePool } from './db.ts'

const app = express()

app.use(express.json())
app.use(cookieParser())
app.use('/api', api)

if (config.isDev) {
  const { createServer } = await import('vite')
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: 'spa',
  })
  app.use(vite.middlewares)
} else {
  const dist = path.resolve(import.meta.dirname, '../client')
  app.use(express.static(dist))
  app.use((_req, res) => {
    res.sendFile(path.join(dist, 'index.html'))
  })
}

const server = app.listen(config.port, () => {
  console.log(
    `[${config.isDev ? 'dev' : 'prod'}] server listening on http://localhost:${config.port}`,
  )
})

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    server.close(async () => {
      await closeActivePool()
      process.exit(0)
    })
    setTimeout(() => process.exit(0), 5_000).unref()
  })
}
