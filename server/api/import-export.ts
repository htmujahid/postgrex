import { Router } from 'express'

import { copyFromRequest, copyToResponse } from '../copy.ts'
import { connectionOf, requireConnection } from '../session.ts'
import { query } from '../db.ts'
import { listCopyTables } from '../sql/import-export.sql.ts'

const CONTENT_TYPES: Record<string, string> = {
  csv: 'text/csv',
  text: 'text/plain',
  binary: 'application/octet-stream',
}

const router = Router()

router.use(requireConnection)

router.get('/options', async (_req, res) => {
  try {
    const { rows } = await query(connectionOf(res), listCopyTables)
    res.json({ tables: rows })
  } catch (err) {
    res.status(503).json({
      error: 'Database unavailable',
      detail: err instanceof Error ? err.message : String(err),
    })
  }
})

function isCopySql(sql: unknown, direction: 'TO STDOUT' | 'FROM STDIN'): sql is string {
  return (
    typeof sql === 'string' &&
    /^COPY\s/i.test(sql.trim()) &&
    sql.toUpperCase().includes(direction)
  )
}

function sanitizeFilename(name: string): string {
  return name.replaceAll(/["\r\n]/g, '')
}

router.get('/export', async (req, res) => {
  const { sql, filename, format } = req.query
  if (!isCopySql(sql, 'TO STDOUT')) {
    res.status(400).json({ error: 'sql must be a COPY … TO STDOUT statement' })
    return
  }
  const name = sanitizeFilename(
    typeof filename === 'string' && filename ? filename : 'export',
  )
  const contentType =
    CONTENT_TYPES[typeof format === 'string' ? format : ''] ??
    'application/octet-stream'
  res.setHeader('Content-Type', contentType)
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${name}"; filename*=UTF-8''${encodeURIComponent(name)}`,
  )
  try {
    await copyToResponse(connectionOf(res), sql, res)
  } catch (err) {
    if (res.headersSent) {
      res.destroy()
      return
    }
    res.status(400).json({
      error: 'Export failed',
      detail: err instanceof Error ? err.message : String(err),
    })
  }
})

router.post('/import', async (req, res) => {
  const { sql } = req.query
  if (!isCopySql(sql, 'FROM STDIN')) {
    res.status(400).json({ error: 'sql must be a COPY … FROM STDIN statement' })
    return
  }
  try {
    const rowCount = await copyFromRequest(connectionOf(res), sql, req)
    res.json({ rowCount })
  } catch (err) {
    res.status(400).json({
      error: 'Import failed',
      detail: err instanceof Error ? err.message : String(err),
    })
  }
})

export default router
