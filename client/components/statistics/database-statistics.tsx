import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { RotateCcwIcon } from "lucide-react"

import { databaseStatisticsQuery } from "@/data/statistics"
import { formatDuration } from "@/lib/utils"
import { ResetStatisticsDialog } from "@/components/statistics/reset-statistics-dialog"
import { StatTile } from "@/components/stat-tile"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

export function DatabaseStatistics() {
  const { data: stats, isPending, error } = useQuery(databaseStatisticsQuery)
  const [resetOpen, setResetOpen] = useState(false)

  if (isPending) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-28 rounded-xl" />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load statistics</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  const since =
    stats.sinceResetSeconds != null
      ? `since reset ${formatDuration(stats.sinceResetSeconds)} ago`
      : "stats never reset"

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          Cumulative counters for the current database, {since}.
        </p>
        <Button variant="outline" size="sm" onClick={() => setResetOpen(true)}>
          <RotateCcwIcon />
          Reset statistics
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          label="Commits"
          value={stats.commits.toLocaleString()}
          detail={`${stats.rollbacks.toLocaleString()} rollbacks`}
        />
        <StatTile
          label="Cache hit ratio"
          value={stats.cacheHitRatio != null ? `${stats.cacheHitRatio}%` : "—"}
          detail="blks_hit / (hit + read)"
        />
        <StatTile
          label="Deadlocks"
          value={stats.deadlocks.toLocaleString()}
          deltaIsGood={stats.deadlocks === 0}
          detail={`${stats.conflicts.toLocaleString()} conflicts`}
        />
        <StatTile
          label="Temp files"
          value={stats.tempFiles.toLocaleString()}
          detail={`${stats.tempBytes} written`}
        />
      </div>
      <ResetStatisticsDialog open={resetOpen} onOpenChange={setResetOpen} />
    </div>
  )
}
