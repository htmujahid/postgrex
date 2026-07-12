import { Router } from 'express'

import { query } from '../db.ts'
import { connectionOf, requireConnection } from '../session.ts'
import { currentLogFile, tailLogFile } from '../sql/logs.sql.ts'

const router = Router()

router.use(requireConnection)

const TAIL_BYTES = 200_000
const MAX_ENTRIES = 500

type LogEntry = {
  timestamp: string | null
  pid: number | null
  level: string
  message: string
}

const LINE_PATTERN =
  /^(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}(?:\.\d+)?(?:\s+\S+)?)\s+\[(\d+)\]\s+(\w+):\s?(.*)$/

function parseLogEntries(content: string, truncated: boolean): LogEntry[] {
  const lines = content.split('\n')
  if (truncated) lines.shift()
  const entries: LogEntry[] = []
  for (const line of lines) {
    if (!line) continue
    const match = LINE_PATTERN.exec(line)
    if (match) {
      entries.push({
        timestamp: match[1] ?? null,
        pid: match[2] ? Number(match[2]) : null,
        level: (match[3] ?? 'LOG').toUpperCase(),
        message: match[4] ?? '',
      })
    } else if (entries.length > 0) {
      const last = entries[entries.length - 1]!
      last.message += `\n${line}`
    } else {
      entries.push({ timestamp: null, pid: null, level: 'LOG', message: line })
    }
  }
  return entries.slice(-MAX_ENTRIES).reverse()
}

router.get('/', async (_req, res) => {
  try {
    const connection = connectionOf(res)
    const { rows: fileRows } = await query<{ path: string | null }>(
      connection,
      currentLogFile,
    )
    const path = fileRows[0]?.path ?? null
    if (!path) {
      res.json({ available: false, path: null, entries: [] })
      return
    }
    const { rows } = await query<{ content: string }>(connection, tailLogFile, [
      path,
      TAIL_BYTES,
    ])
    const content = rows[0]?.content ?? ''
    res.json({
      available: true,
      path,
      entries: parseLogEntries(content, content.length >= TAIL_BYTES),
    })
  } catch (err) {
    res.status(503).json({
      error: 'Database unavailable',
      detail: err instanceof Error ? err.message : String(err),
    })
  }
})

export default router
