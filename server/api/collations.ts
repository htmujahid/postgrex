import { Router } from 'express'

import { query } from '../db.ts'
import { connectionOf, requireConnection } from '../session.ts'
import { listCollationNames, listCollations } from '../sql/collation.sql.ts'
import { listRoles as listOwnerRoles } from '../sql/database.sql.ts'
import { listSchemaNames } from '../sql/schema.sql.ts'

const router = Router()

router.use(requireConnection)

router.get('/', async (req, res) => {
  const schema = req.query.schema
  if (typeof schema !== 'string' || !schema) {
    res.status(400).json({ error: 'Missing schema parameter' })
    return
  }
  try {
    const { rows } = await query(connectionOf(res), listCollations, [schema])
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
    const [schemas, roles, collations] = await Promise.all([
      query(connection, listSchemaNames),
      query(connection, listOwnerRoles),
      query(connection, listCollationNames),
    ])
    res.json({
      schemas: schemas.rows,
      roles: roles.rows,
      collations: collations.rows,
    })
  } catch (err) {
    res.status(503).json({
      error: 'Database unavailable',
      detail: err instanceof Error ? err.message : String(err),
    })
  }
})

export default router
