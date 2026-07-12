import { useQuery } from "@tanstack/react-query"

import { connectionQuery } from "@/data/connection"
import { sessionInfoQuery } from "@/data/dashboard"
import { formatDuration } from "@/lib/utils"
import { StatusDot, type Status } from "@/components/status-dot"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function CurrentConnectionCard() {
  const { data: connection } = useQuery(connectionQuery)
  const { data: session, isPending, error } = useQuery(sessionInfoQuery)

  const status: { dot: Status; label: string } = isPending
    ? { dot: "neutral", label: "checking" }
    : error
      ? { dot: "critical", label: "unreachable" }
      : { dot: "good", label: "connected" }

  const details = [
    {
      label: "Host",
      value: connection && `${connection.host}:${connection.port}`,
    },
    { label: "Database", value: session?.database },
    { label: "User", value: session?.user },
    {
      label: "Server version",
      value: session && `PostgreSQL ${session.serverVersion}`,
    },
    {
      label: "Encryption",
      value: session && (session.ssl ? (session.sslVersion ?? "SSL") : "none"),
    },
    { label: "Backend PID", value: session && String(session.backendPid) },
    {
      label: "Connected for",
      value: session && formatDuration(session.connectedSeconds),
    },
    { label: "Application name", value: session?.applicationName || undefined },
  ]

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-1.5">
            <CardTitle className="text-base">Current connection</CardTitle>
            <CardDescription>
              The session this client is using right now.
            </CardDescription>
          </div>
          <Badge variant="outline">
            <StatusDot status={status.dot} />
            {status.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
          {details.map((item) => (
            <div key={item.label}>
              <dt className="text-xs text-muted-foreground">{item.label}</dt>
              <dd className="mt-1 text-sm font-medium">
                {isPending && !item.value ? (
                  <Skeleton className="h-4 w-24" />
                ) : (
                  (item.value ?? "—")
                )}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  )
}
