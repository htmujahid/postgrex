import { Router } from 'express'

import { query } from '../db.ts'
import { connectionOf, requireConnection } from '../session.ts'
import { listRoles as listOwnerRoles } from '../sql/database.sql.ts'
import {
  listFdwHandlers,
  listForeignDataWrappers,
} from '../sql/foreign-data-wrapper.sql.ts'

const router = Router()

router.use(requireConnection)

router.get('/', async (_req, res) => {
  try {
    const { rows } = await query(connectionOf(res), listForeignDataWrappers)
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
    const [roles, handlers] = await Promise.all([
      query(connection, listOwnerRoles),
      query(connection, listFdwHandlers),
    ])
    res.json({ roles: roles.rows, handlers: handlers.rows })
  } catch (err) {
    res.status(503).json({
      error: 'Database unavailable',
      detail: err instanceof Error ? err.message : String(err),
    })
  }
})

export default router
