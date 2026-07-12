import { Router } from 'express'

import { query } from '../db.ts'
import { connectionOf, requireConnection } from '../session.ts'
import { listRoles as listOwnerRoles } from '../sql/database.sql.ts'
import { listForeignServers, listWrappers } from '../sql/foreign-server.sql.ts'

const router = Router()

router.use(requireConnection)

router.get('/', async (_req, res) => {
  try {
    const { rows } = await query(connectionOf(res), listForeignServers)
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
    const [wrappers, roles] = await Promise.all([
      query(connection, listWrappers),
      query(connection, listOwnerRoles),
    ])
    res.json({ wrappers: wrappers.rows, roles: roles.rows })
  } catch (err) {
    res.status(503).json({
      error: 'Database unavailable',
      detail: err instanceof Error ? err.message : String(err),
    })
  }
})

export default router
