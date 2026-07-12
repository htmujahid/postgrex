import { Router } from 'express'

import { query } from '../db.ts'
import { connectionOf, requireConnection } from '../session.ts'
import { listTransformLanguages, listTransforms } from '../sql/transform.sql.ts'

const router = Router()

router.use(requireConnection)

router.get('/', async (_req, res) => {
  try {
    const { rows } = await query(connectionOf(res), listTransforms)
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
    const { rows } = await query(connectionOf(res), listTransformLanguages)
    res.json({ languages: rows })
  } catch (err) {
    res.status(503).json({
      error: 'Database unavailable',
      detail: err instanceof Error ? err.message : String(err),
    })
  }
})

export default router
