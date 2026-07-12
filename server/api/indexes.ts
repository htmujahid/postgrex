import { Router } from 'express'

import { query } from '../db.ts'
import { connectionOf, requireConnection } from '../session.ts'
import {
  listIndexes,
  listIndexMethods,
  listIndexTables,
} from '../sql/index.sql.ts'

const router = Router()

router.use(requireConnection)

router.get('/', async (req, res) => {
  const schema = req.query.schema
  if (typeof schema !== 'string' || !schema) {
    res.status(400).json({ error: 'Missing schema parameter' })
    return
  }
  try {
    const { rows } = await query(connectionOf(res), listIndexes, [schema])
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
    const connection = connectionOf(res)
    const [tables, methods] = await Promise.all([
      query(connection, listIndexTables),
      query(connection, listIndexMethods),
    ])
    res.json({ tables: tables.rows, methods: methods.rows })
  } catch (err) {
    res.status(503).json({
      error: 'Database unavailable',
      detail: err instanceof Error ? err.message : String(err),
    })
  }
})

export default router
