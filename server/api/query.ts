import { Router } from 'express'
import type pg from 'pg'

import { getPool } from '../db.ts'
import { connectionOf, requireConnection } from '../session.ts'

const MAX_ROWS = 5_000

type StatementResult = {
  command: string
  rowCount: number | null
  columns: string[]
  rows: unknown[][]
  truncated: boolean
}

function toStatementResult(result: pg.QueryResult): StatementResult {
  const rows = (result.rows ?? []) as unknown[][]
  return {
    command: result.command,
    rowCount: result.rowCount,
    columns: (result.fields ?? []).map((field) => field.name),
    rows: rows.slice(0, MAX_ROWS),
    truncated: rows.length > MAX_ROWS,
  }
}

const router = Router()

router.use(requireConnection)

router.post('/', async (req, res) => {
  const { sql } = (req.body ?? {}) as Record<string, unknown>
  if (typeof sql !== 'string' || !sql.trim()) {
    res.status(400).json({ error: 'sql is required' })
    return
  }
  const started = process.hrtime.bigint()
  try {
    const raw = (await getPool(connectionOf(res)).query({
      text: sql,
      rowMode: 'array',
    })) as pg.QueryResult | pg.QueryResult[]
    const durationMs = Number(process.hrtime.bigint() - started) / 1e6
    const results = (Array.isArray(raw) ? raw : [raw]).map(toStatementResult)
    res.json({ durationMs, results })
  } catch (err) {
    const pgError = err as Partial<pg.DatabaseError> & { message?: string }
    res.status(400).json({
      error: 'Query failed',
      detail: pgError.message ?? String(err),
      hint: pgError.hint ?? null,
      position: pgError.position ? Number(pgError.position) : null,
    })
  }
})

export default router
