import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import type { NextFunction, Request, Response } from 'express'

import { config } from './config.ts'

export type ConnectionConfig = {
  host: string
  port: number
  database: string
  user: string
  password: string
}

export const COOKIE_NAME = 'pg_session'

let cachedSecret: Buffer | undefined

function getSecret(): Buffer {
  if (cachedSecret) return cachedSecret
  if (process.env.SESSION_SECRET) {
    cachedSecret = crypto
      .createHash('sha256')
      .update(process.env.SESSION_SECRET)
      .digest()
    return cachedSecret
  }
  const dir = path.resolve(process.cwd(), 'node_modules/.postgrex')
  const file = path.join(dir, 'secret')
  try {
    const stored = Buffer.from(fs.readFileSync(file, 'utf8').trim(), 'hex')
    if (stored.length === 32) {
      cachedSecret = stored
      return cachedSecret
    }
  } catch {}
  cachedSecret = crypto.randomBytes(32)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(file, cachedSecret.toString('hex'), { mode: 0o600 })
  return cachedSecret
}

export function seal(connection: ConnectionConfig): string {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', getSecret(), iv)
  const data = Buffer.concat([
    cipher.update(JSON.stringify(connection), 'utf8'),
    cipher.final(),
  ])
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString('base64url')
}

export function unseal(token: string): ConnectionConfig | null {
  try {
    const raw = Buffer.from(token, 'base64url')
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      getSecret(),
      raw.subarray(0, 12),
    )
    decipher.setAuthTag(raw.subarray(12, 28))
    const json = Buffer.concat([
      decipher.update(raw.subarray(28)),
      decipher.final(),
    ]).toString('utf8')
    return JSON.parse(json) as ConnectionConfig
  } catch {
    return null
  }
}

export function setConnectionCookie(
  res: Response,
  connection: ConnectionConfig,
): void {
  res.cookie(COOKIE_NAME, seal(connection), {
    httpOnly: true,
    sameSite: 'lax',
    secure: !config.isDev,
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  })
}

export function clearConnectionCookie(res: Response): void {
  res.clearCookie(COOKIE_NAME, { path: '/' })
}

export function getConnection(req: Request): ConnectionConfig | null {
  const token = (req.cookies as Record<string, string> | undefined)?.[
    COOKIE_NAME
  ]
  return token ? unseal(token) : null
}

export function requireConnection(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const connection = getConnection(req)
  if (!connection) {
    res.status(401).json({ error: 'Not connected' })
    return
  }
  res.locals.connection = connection
  next()
}

export function connectionOf(res: Response): ConnectionConfig {
  return res.locals.connection as ConnectionConfig
}
