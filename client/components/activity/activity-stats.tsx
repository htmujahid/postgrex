import { useQuery } from "@tanstack/react-query"

import { activityQuery } from "@/data/activity"
import { formatDuration } from "@/lib/utils"
import { StatTile } from "@/components/stat-tile"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"

export function ActivityStats() {
  const { data: sessions, isPending, error } = useQuery(activityQuery)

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
        <AlertTitle>Could not load activity</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  const active = sessions.filter((session) => session.state === "active")
  const idleInTransaction = sessions.filter((session) =>
    session.state?.startsWith("idle in transaction"),
  )
  const longest = active
    .filter((session) => session.queryDurationSeconds != null)
    .sort(
      (a, b) => (b.queryDurationSeconds ?? 0) - (a.queryDurationSeconds ?? 0),
    )[0]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatTile
        label="Backends"
        value={String(sessions.length)}
        detail="excluding this client"
      />
      <StatTile
        label="Active"
        value={String(active.length)}
        detail="running a query now"
      />
      <StatTile
        label="Idle in transaction"
        value={String(idleInTransaction.length)}
        deltaIsGood={idleInTransaction.length === 0}
        detail="holding snapshots"
      />
      <StatTile
        label="Longest query"
        value={
          longest ? formatDuration(longest.queryDurationSeconds ?? 0) : "—"
        }
        detail={longest ? `pid ${longest.pid}` : "none running"}
      />
    </div>
  )
}
