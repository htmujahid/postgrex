import { Router } from 'express'

import { query } from '../db.ts'
import { getConnection } from '../session.ts'
import { ping } from '../sql/connection.sql.ts'

const router = Router()

router.get('/', async (req, res) => {
  const connection = getConnection(req)
  let database: 'ok' | 'unreachable' | 'not connected' = 'not connected'
  if (connection) {
    try {
      await query(connection, ping)
      database = 'ok'
    } catch {
      database = 'unreachable'
    }
  }
  res.json({
    status: 'ok',
    database,
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  })
})

export default router
