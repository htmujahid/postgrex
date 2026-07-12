import { useQuery } from "@tanstack/react-query"

import { backupsQuery } from "@/data/backups"
import { formatBytes, formatDuration } from "@/lib/utils"
import { StatTile } from "@/components/stat-tile"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"

export function BackupsStats() {
  const { data: backups, isPending, error } = useQuery(backupsQuery)

  if (isPending) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-28 rounded-xl" />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load backups</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  const totalBytes = backups.reduce((sum, backup) => sum + backup.sizeBytes, 0)
  const latest = [...backups].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]
  const latestAgeSeconds = latest
    ? (Date.now() - new Date(latest.createdAt).getTime()) / 1000
    : null

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <StatTile label="Backups" value={String(backups.length)} detail="stored on disk" />
      <StatTile
        label="Total size"
        value={formatBytes(totalBytes)}
        detail="across all backups"
      />
      <StatTile
        label="Most recent"
        value={latestAgeSeconds != null ? `${formatDuration(latestAgeSeconds)} ago` : "—"}
        detail={latest?.name ?? "no backups yet"}
      />
    </div>
  )
}
