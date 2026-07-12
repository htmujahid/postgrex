import { Router } from 'express'

import { query } from '../db.ts'
import { connectionOf, requireConnection } from '../session.ts'
import { listAggregates } from '../sql/aggregate.sql.ts'
import { listRoles as listOwnerRoles } from '../sql/database.sql.ts'
import { listSchemaNames } from '../sql/schema.sql.ts'

const router = Router()

router.use(requireConnection)

router.get('/', async (req, res) => {
  const schema = typeof req.query.schema === 'string' ? req.query.schema : ''
  if (!schema) {
    res.status(400).json({ error: 'Missing schema parameter' })
    return
  }
  try {
    const { rows } = await query(connectionOf(res), listAggregates, [schema])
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
    const [schemas, roles] = await Promise.all([
      query(connection, listSchemaNames),
      query(connection, listOwnerRoles),
    ])
    res.json({ schemas: schemas.rows, roles: roles.rows })
  } catch (err) {
    res.status(503).json({
      error: 'Database unavailable',
      detail: err instanceof Error ? err.message : String(err),
    })
  }
})

export default router
