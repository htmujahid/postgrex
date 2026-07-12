import { Router } from 'express'

import { query } from '../db.ts'
import { connectionOf, requireConnection } from '../session.ts'
import { databaseStatistics, tableStatistics } from '../sql/statistics.sql.ts'

const router = Router()

router.use(requireConnection)

router.get('/database', async (_req, res) => {
  try {
    const { rows } = await query(connectionOf(res), databaseStatistics)
    res.json(rows[0])
  } catch (err) {
    res.status(503).json({
      error: 'Database unavailable',
      detail: err instanceof Error ? err.message : String(err),
    })
  }
})

router.get('/tables', async (_req, res) => {
  try {
    const { rows } = await query(connectionOf(res), tableStatistics)
    res.json(rows)
  } catch (err) {
    res.status(503).json({
      error: 'Database unavailable',
      detail: err instanceof Error ? err.message : String(err),
    })
  }
})

export default router
