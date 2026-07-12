import { Router } from 'express'

import {
  createBackup,
  deleteBackup,
  listBackups,
  resolveBackupPath,
} from '../backups.ts'
import { connectionOf, requireConnection } from '../session.ts'

const router = Router()

router.use(requireConnection)

router.get('/', async (_req, res) => {
  try {
    res.json(await listBackups())
  } catch (err) {
    res.status(500).json({
      error: 'Could not list backups',
      detail: err instanceof Error ? err.message : String(err),
    })
  }
})

router.post('/', async (_req, res) => {
  try {
    res.status(201).json(await createBackup(connectionOf(res)))
  } catch (err) {
    res.status(500).json({
      error: 'Backup failed',
      detail: err instanceof Error ? err.message : String(err),
    })
  }
})

router.get('/:name/download', (req, res) => {
  try {
    res.download(resolveBackupPath(req.params.name))
  } catch (err) {
    res.status(400).json({
      error: 'Invalid backup name',
      detail: err instanceof Error ? err.message : String(err),
    })
  }
})

router.delete('/:name', async (req, res) => {
  try {
    await deleteBackup(req.params.name)
    res.status(204).end()
  } catch (err) {
    res.status(400).json({
      error: 'Could not delete backup',
      detail: err instanceof Error ? err.message : String(err),
    })
  }
})

export default router
