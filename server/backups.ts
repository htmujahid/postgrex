import { spawn } from 'node:child_process'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

import type { ConnectionConfig } from './session.ts'

const BACKUPS_DIR = path.join(os.homedir(), '.postgrex', 'backups')

export type BackupInfo = {
  name: string
  database: string
  sizeBytes: number
  createdAt: string
}

const NAME_PATTERN = /^[A-Za-z0-9._-]+\.dump$/

function backupPath(name: string): string {
  if (!NAME_PATTERN.test(name)) {
    throw new Error('Invalid backup name')
  }
  const resolved = path.join(BACKUPS_DIR, name)
  if (path.dirname(resolved) !== BACKUPS_DIR) {
    throw new Error('Invalid backup name')
  }
  return resolved
}

function databaseOf(name: string): string {
  const separator = name.lastIndexOf('__')
  return separator === -1 ? name.replace(/\.dump$/, '') : name.slice(0, separator)
}

export async function listBackups(): Promise<BackupInfo[]> {
  await fs.mkdir(BACKUPS_DIR, { recursive: true })
  const entries = await fs.readdir(BACKUPS_DIR)
  const backups = await Promise.all(
    entries
      .filter((name) => NAME_PATTERN.test(name))
      .map(async (name) => {
        const stat = await fs.stat(path.join(BACKUPS_DIR, name))
        return {
          name,
          database: databaseOf(name),
          sizeBytes: stat.size,
          createdAt: stat.mtime.toISOString(),
        }
      }),
  )
  return backups.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function createBackup(
  connection: ConnectionConfig,
): Promise<BackupInfo> {
  await fs.mkdir(BACKUPS_DIR, { recursive: true })
  const safeDatabase = connection.database.replace(/[^A-Za-z0-9_-]/g, '_')
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
  const name = `${safeDatabase}__${timestamp}.dump`
  const filePath = path.join(BACKUPS_DIR, name)

  try {
    await new Promise<void>((resolve, reject) => {
      const child = spawn(
        'pg_dump',
        [
          '-h', connection.host,
          '-p', String(connection.port),
          '-U', connection.user,
          '-d', connection.database,
          '-Fc',
          '-f', filePath,
        ],
        { env: { ...process.env, PGPASSWORD: connection.password } },
      )
      let stderr = ''
      child.stderr.on('data', (chunk: Buffer) => {
        stderr += chunk.toString()
      })
      child.on('error', (err: NodeJS.ErrnoException) => {
        if (err.code === 'ENOENT') {
          reject(
            new Error(
              'pg_dump not found on PATH — install the PostgreSQL client tools to enable backups.',
            ),
          )
        } else {
          reject(err)
        }
      })
      child.on('close', (code) => {
        if (code === 0) resolve()
        else reject(new Error(stderr.trim() || `pg_dump exited with code ${code}`))
      })
    })
  } catch (err) {
    await fs.unlink(filePath).catch(() => undefined)
    throw err
  }

  const stat = await fs.stat(filePath)
  return {
    name,
    database: connection.database,
    sizeBytes: stat.size,
    createdAt: stat.mtime.toISOString(),
  }
}

export async function deleteBackup(name: string): Promise<void> {
  await fs.unlink(backupPath(name))
}

export function resolveBackupPath(name: string): string {
  return backupPath(name)
}
