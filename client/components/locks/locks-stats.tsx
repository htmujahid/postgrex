import { useQuery } from "@tanstack/react-query"

import { blockingChainsQuery, locksQuery } from "@/data/locks"
import { formatDuration } from "@/lib/utils"
import { StatTile } from "@/components/stat-tile"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"

export function LocksStats() {
  const locks = useQuery(locksQuery)
  const chains = useQuery(blockingChainsQuery)

  if (locks.isPending || chains.isPending) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-28 rounded-xl" />
        ))}
      </div>
    )
  }

  const error = locks.error ?? chains.error
  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load locks</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  if (!locks.data || !chains.data) return null

  const granted = locks.data.filter((lock) => lock.granted)
  const waiting = locks.data.filter((lock) => !lock.granted)
  const blockedPids = new Set(chains.data.map((chain) => chain.blockedPid))
  const backendCount = new Set(locks.data.map((lock) => lock.pid)).size
  const longestWait = chains.data
    .filter((chain) => chain.waitingSeconds != null)
    .sort((a, b) => (b.waitingSeconds ?? 0) - (a.waitingSeconds ?? 0))[0]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatTile
        label="Locks held"
        value={String(locks.data.length)}
        detail={`across ${backendCount} backend${backendCount === 1 ? "" : "s"}`}
      />
      <StatTile
        label="Granted"
        value={String(granted.length)}
        detail="not contended"
      />
      <StatTile
        label="Waiting"
        value={String(waiting.length)}
        deltaIsGood={waiting.length === 0}
        detail="queued behind another lock"
      />
      <StatTile
        label="Blocked sessions"
        value={String(blockedPids.size)}
        detail={
          longestWait
            ? `longest waiting ${formatDuration(longestWait.waitingSeconds ?? 0)}`
            : "none waiting"
        }
      />
    </div>
  )
}
