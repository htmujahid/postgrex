import { useQuery } from "@tanstack/react-query"

import { connectionLimitsQuery, connectionsQuery } from "@/data/connections"
import { StatTile } from "@/components/stat-tile"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"

export function ConnectionsStats() {
  const groups = useQuery(connectionsQuery)
  const limits = useQuery(connectionLimitsQuery)

  if (groups.isPending || limits.isPending) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-28 rounded-xl" />
        ))}
      </div>
    )
  }

  const error = groups.error ?? limits.error
  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load connections</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  if (!groups.data || !limits.data) return null

  const active = groups.data.reduce((sum, group) => sum + group.active, 0)
  const idleInTransaction = groups.data.reduce(
    (sum, group) => sum + group.idleInTransaction,
    0,
  )
  const usedPct = Math.round(
    (limits.data.totalConnections / limits.data.maxConnections) * 100,
  )

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatTile
        label="Connections used"
        value={`${limits.data.totalConnections} / ${limits.data.maxConnections}`}
        deltaIsGood={usedPct < 80}
        delta={`${usedPct}%`}
        detail={`${limits.data.reservedConnections} reserved for superuser`}
      />
      <StatTile
        label="Active"
        value={String(active)}
        detail="running a query now"
      />
      <StatTile
        label="Idle in transaction"
        value={String(idleInTransaction)}
        deltaIsGood={idleInTransaction === 0}
        detail="holding snapshots"
      />
      <StatTile
        label="Databases connected"
        value={String(new Set(groups.data.map((group) => group.database)).size)}
        detail={`${new Set(groups.data.map((group) => group.user)).size} distinct users`}
      />
    </div>
  )
}
