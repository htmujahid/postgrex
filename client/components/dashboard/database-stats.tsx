import { useQuery } from "@tanstack/react-query"

import { databaseOverviewQuery } from "@/data/dashboard"
import { StatTile } from "@/components/stat-tile"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"

export function DatabaseStats() {
  const { data: overview, isPending, error } = useQuery(databaseOverviewQuery)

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
        <AlertTitle>Could not load database stats</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  const tiles = [
    {
      label: "Size",
      value: overview.size,
      detail: `owned by ${overview.owner}`,
    },
    {
      label: "Tables",
      value: String(overview.tableCount),
      detail: `across ${overview.schemaCount} schema${overview.schemaCount === 1 ? "" : "s"}`,
    },
    {
      label: "Sessions",
      value: String(overview.backends),
      detail: `${overview.activeSessions} active`,
    },
    {
      label: "Cache hit ratio",
      value:
        overview.cacheHitRatio != null ? `${overview.cacheHitRatio}%` : "—",
      detail: "since stats reset",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {tiles.map((tile) => (
        <StatTile key={tile.label} {...tile} />
      ))}
    </div>
  )
}
