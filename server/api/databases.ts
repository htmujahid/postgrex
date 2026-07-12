import { Router } from 'express'

import { query } from '../db.ts'
import { connectionOf, requireConnection } from '../session.ts'
import {
  listDatabases,
  listEncodings,
  listRoles,
  listTablespaces,
  listTemplates,
} from '../sql/database.sql.ts'

const router = Router()

router.use(requireConnection)

router.get('/', async (_req, res) => {
  try {
    const { rows } = await query(connectionOf(res), listDatabases)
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
    const [roles, templates, encodings, tablespaces] = await Promise.all([
      query(connection, listRoles),
      query(connection, listTemplates),
      query(connection, listEncodings),
      query(connection, listTablespaces),
    ])
    res.json({
      roles: roles.rows,
      templates: templates.rows,
      encodings: encodings.rows,
      tablespaces: tablespaces.rows,
    })
  } catch (err) {
    res.status(503).json({
      error: 'Database unavailable',
      detail: err instanceof Error ? err.message : String(err),
    })
  }
})

export default router
