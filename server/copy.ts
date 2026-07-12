import { pipeline } from 'node:stream/promises'
import type { Request, Response } from 'express'
import { from as copyFrom, to as copyTo } from 'pg-copy-streams'

import { getPool } from './db.ts'
import type { ConnectionConfig } from './session.ts'

export async function copyToResponse(
  connection: ConnectionConfig,
  sql: string,
  res: Response,
): Promise<void> {
  const client = await getPool(connection).connect()
  try {
    await pipeline(client.query(copyTo(sql)), res)
  } finally {
    client.release()
  }
}

export async function copyFromRequest(
  connection: ConnectionConfig,
  sql: string,
  req: Request,
): Promise<number> {
  const client = await getPool(connection).connect()
  try {
    const stream = client.query(copyFrom(sql))
    await pipeline(req, stream)
    return stream.rowCount
  } finally {
    client.release()
  }
}
