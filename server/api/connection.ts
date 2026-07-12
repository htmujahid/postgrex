import { Router } from 'express'

import { testConnection } from '../db.ts'
import {
  clearConnectionCookie,
  getConnection,
  setConnectionCookie,
  type ConnectionConfig,
} from '../session.ts'

const router = Router()

function errorDetail(err: unknown): string {
  return err instanceof Error ? err.message : String(err)
}

router.post('/', async (req, res) => {
  const { host, port, database, user, password } = (req.body ?? {}) as Record<
    string,
    string
  >
  if (!host || !database || !user) {
    res.status(400).json({ error: 'host, database, and user are required' })
    return
  }
  const connection: ConnectionConfig = {
    host,
    port: Number(port) || 5432,
    database,
    user,
    password: password ?? '',
  }
  try {
    const info = await testConnection(connection)
    setConnectionCookie(res, connection)
    res.json({ connected: true, ...info })
  } catch (err) {
    res
      .status(400)
      .json({ error: 'Connection failed', detail: errorDetail(err) })
  }
})

router.get('/', (req, res) => {
  const connection = getConnection(req)
  if (!connection) {
    res.status(401).json({ error: 'Not connected' })
    return
  }
  const { host, port, database, user } = connection
  res.json({ host, port, database, user })
})

router.put('/database', async (req, res) => {
  const connection = getConnection(req)
  if (!connection) {
    res.status(401).json({ error: 'Not connected' })
    return
  }
  const { database } = (req.body ?? {}) as Record<string, string>
  if (!database) {
    res.status(400).json({ error: 'database is required' })
    return
  }
  const next: ConnectionConfig = { ...connection, database }
  try {
    await testConnection(next)
    setConnectionCookie(res, next)
    res.json({ connected: true, database })
  } catch (err) {
    res
      .status(400)
      .json({ error: 'Could not switch database', detail: errorDetail(err) })
  }
})

router.delete('/', (_req, res) => {
  clearConnectionCookie(res)
  res.json({ connected: false })
})

export default router
