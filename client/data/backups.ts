import { queryOptions } from "@tanstack/react-query"

import { api } from "@/lib/api"

export type BackupInfo = {
  name: string
  database: string
  sizeBytes: number
  createdAt: string
}

export const backupsQuery = queryOptions({
  queryKey: ["backups"],
  queryFn: () => api.get<BackupInfo[]>("/api/backups"),
})

export function createBackup() {
  return api.post<BackupInfo>("/api/backups")
}

export function deleteBackup(name: string) {
  return api.delete(`/api/backups/${encodeURIComponent(name)}`)
}

export function backupDownloadUrl(name: string): string {
  return `/api/backups/${encodeURIComponent(name)}/download`
}
