import { useState } from "react"
import { useQuery } from "@tanstack/react-query"

import { blockingChainsQuery, type BlockingChain } from "@/data/locks"
import { formatDuration } from "@/lib/utils"
import { TerminateBackendDialog } from "@/components/activity/terminate-backend-dialog"
import { StatusDot } from "@/components/status-dot"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function BlockingChainsCard() {
  const { data: chains, isPending, error } = useQuery(blockingChainsQuery)
  const [terminating, setTerminating] = useState<BlockingChain | null>(null)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Blocking chains</CardTitle>
        <CardDescription>
          Who is waiting on whom, via pg_blocking_pids(). Terminating the
          blocker releases everything behind it.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {isPending ? (
          Array.from({ length: 2 }, (_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-md" />
          ))
        ) : error ? (
          <Alert variant="destructive">
            <AlertTitle>Could not load blocking chains</AlertTitle>
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
        ) : chains.length ? (
          chains.map((chain) => (
            <div
              key={`${chain.blockedPid}-${chain.blockerPid}`}
              className="flex flex-wrap items-center justify-between gap-4 rounded-md border p-4"
            >
              <div className="flex min-w-0 flex-col gap-1 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">
                    <StatusDot status="critical" />
                    pid {chain.blockedPid} waiting{" "}
                    {formatDuration(chain.waitingSeconds ?? 0)}
                  </Badge>
                  <span className="text-muted-foreground">
                    needs {chain.mode ?? "a lock"}
                    {chain.relation ? ` on ${chain.relation}` : ""}, held by
                  </span>
                  <Badge variant="outline">pid {chain.blockerPid}</Badge>
                </div>
                <div className="truncate font-mono text-xs text-muted-foreground">
                  blocked: {chain.blockedQuery || "—"}
                </div>
                <div className="truncate font-mono text-xs text-muted-foreground">
                  blocker: {chain.blockerQuery || "—"}
                </div>
              </div>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setTerminating(chain)}
              >
                Terminate blocker
              </Button>
            </div>
          ))
        ) : (
          <p className="text-sm text-muted-foreground">
            No sessions are currently blocked.
          </p>
        )}
      </CardContent>
      {terminating && (
        <TerminateBackendDialog
          session={{
            pid: terminating.blockerPid,
            user: terminating.blockerUser,
          }}
          open
          onOpenChange={(open) => !open && setTerminating(null)}
        />
      )}
    </Card>
  )
}
