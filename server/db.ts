import pg from 'pg'

import type { ConnectionConfig } from './session.ts'
import { connectionInfo } from './sql/connection.sql.ts'

let active: { key: string; pool: pg.Pool } | undefined

function keyOf(connection: ConnectionConfig): string {
  return `${connection.user}@${connection.host}:${connection.port}/${connection.database}`
}

export function getPool(connection: ConnectionConfig): pg.Pool {
  const key = keyOf(connection)
  if (active && active.key !== key) {
    const previous = active.pool
    active = undefined
    void previous.end().catch((err: Error) => {
      console.error('[db] error closing previous pool:', err.message)
    })
  }
  if (!active) {
    const pool = new pg.Pool({
      ...connection,
      application_name: 'postgrex',
      max: 4,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    })
    pool.on('error', (err) => {
      console.error(`[db] idle client error on ${key}:`, err.message)
    })
    active = { key, pool }
  }
  return active.pool
}

export function query<T extends pg.QueryResultRow = pg.QueryResultRow>(
  connection: ConnectionConfig,
  text: string,
  params?: unknown[],
): Promise<pg.QueryResult<T>> {
  return getPool(connection).query<T>(text, params as never)
}

export async function testConnection(
  connection: ConnectionConfig,
): Promise<{ database: string; version: string }> {
  const client = new pg.Client({
    ...connection,
    connectionTimeoutMillis: 5_000,
  })
  await client.connect()
  try {
    const { rows } = await client.query<{ database: string; version: string }>(
      connectionInfo,
    )
    return rows[0]!
  } finally {
    await client.end()
  }
}

export async function closeActivePool(): Promise<void> {
  if (active) {
    const closing = active.pool
    active = undefined
    await closing.end()
  }
}
