import { Router, type RequestHandler } from 'express'

import { query } from '../db.ts'
import { connectionOf, requireConnection } from '../session.ts'
import { databaseOverview, sessionInfo } from '../sql/dashboard.sql.ts'

const router = Router()

router.use(requireConnection)

function sendRow(sql: string): RequestHandler {
  return async (_req, res) => {
    try {
      const { rows } = await query(connectionOf(res), sql)
      res.json(rows[0])
    } catch (err) {
      res.status(503).json({
        error: 'Database unavailable',
        detail: err instanceof Error ? err.message : String(err),
      })
    }
  }
}

router.get('/database', sendRow(databaseOverview))
router.get('/session', sendRow(sessionInfo))

export default router
