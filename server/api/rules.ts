import { Router } from 'express'

import { query } from '../db.ts'
import { connectionOf, requireConnection } from '../session.ts'
import { listRules, listRuleTables } from '../sql/rule.sql.ts'

const router = Router()

router.use(requireConnection)

router.get('/', async (req, res) => {
  const schema = req.query.schema
  if (typeof schema !== 'string' || !schema) {
    res.status(400).json({ error: 'Missing schema parameter' })
    return
  }
  try {
    const { rows } = await query(connectionOf(res), listRules, [schema])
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
    const { rows } = await query(connectionOf(res), listRuleTables)
    res.json({ tables: rows })
  } catch (err) {
    res.status(503).json({
      error: 'Database unavailable',
      detail: err instanceof Error ? err.message : String(err),
    })
  }
})

export default router
