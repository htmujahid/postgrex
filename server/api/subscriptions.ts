import { Router } from 'express'

import { query } from '../db.ts'
import { connectionOf, requireConnection } from '../session.ts'
import { listRoles as listOwnerRoles } from '../sql/database.sql.ts'
import { listSubscriptions } from '../sql/subscription.sql.ts'

const router = Router()

router.use(requireConnection)

router.get('/', async (_req, res) => {
  try {
    const { rows } = await query(connectionOf(res), listSubscriptions)
    res.json(rows)
  } catch (err) {
    res.status(503).json({
      error: 'Database unavailable',
      detail: err instanceof Error ? err.message : String(err),
    })
  }
})

router.get('/options', async (_req, res) => {
  try {
    const { rows } = await query(connectionOf(res), listOwnerRoles)
    res.json({ roles: rows })
  } catch (err) {
    res.status(503).json({
      error: 'Database unavailable',
      detail: err instanceof Error ? err.message : String(err),
    })
  }
})

export default router
