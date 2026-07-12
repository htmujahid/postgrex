import { Router } from 'express'

import { query } from '../db.ts'
import { connectionOf, requireConnection } from '../session.ts'
import { listBlockingChains, listLocks } from '../sql/lock.sql.ts'

const router = Router()

router.use(requireConnection)

router.get('/', async (_req, res) => {
  try {
    const { rows } = await query(connectionOf(res), listLocks)
    res.json(rows)
  } catch (err) {
    res.status(503).json({
      error: 'Database unavailable',
      detail: err instanceof Error ? err.message : String(err),
    })
  }
})

router.get('/blocking-chains', async (_req, res) => {
  try {
    const { rows } = await query(connectionOf(res), listBlockingChains)
    res.json(rows)
  } catch (err) {
    res.status(503).json({
      error: 'Database unavailable',
      detail: err instanceof Error ? err.message : String(err),
    })
  }
})

export default router
