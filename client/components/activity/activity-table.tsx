import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { SearchIcon } from "lucide-react"

import { activityQuery } from "@/data/activity"
import { useSearchParamState } from "@/hooks/use-search-param-state"
import { formatDuration } from "@/lib/utils"
import { ActivityRowActions } from "@/components/activity/activity-row-actions"
import { StatusDot, type Status } from "@/components/status-dot"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const STATE_STATUS: Record<string, Status> = {
  active: "good",
  idle: "neutral",
  "idle in transaction": "warning",
  "idle in transaction (aborted)": "critical",
  "fastpath function call": "neutral",
  disabled: "neutral",
}

const columns = [
  "PID",
  "User",
  "Database",
  "Backend type",
  "State",
  "Wait event",
  "Duration",
  "Query",
]

export function ActivityTable() {
  const { data: sessions, isPending, error } = useQuery(activityQuery)
  const [search, setSearch] = useSearchParamState("q")
  const [stateFilter, setStateFilter] = useState("all")

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load activity</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  const needle = search.trim().toLowerCase()
  const filtered = sessions?.filter((session) => {
    if (stateFilter !== "all" && session.state !== stateFilter) return false
    return (
      !needle ||
      session.query?.toLowerCase().includes(needle) ||
      session.user?.toLowerCase().includes(needle) ||
      session.applicationName?.toLowerCase().includes(needle) ||
      String(session.pid).includes(needle)
    )
  })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Select value={stateFilter} onValueChange={(value) => setStateFilter(value ?? "all")}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All states</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="idle">Idle</SelectItem>
            <SelectItem value="idle in transaction">
              Idle in transaction
            </SelectItem>
            <SelectItem value="idle in transaction (aborted)">
              Idle in transaction (aborted)
            </SelectItem>
          </SelectContent>
        </Select>
        <div className="relative w-full max-w-xs">
          <SearchIcon className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-8"
            placeholder="Search by query, user, or PID…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {columns.map((column) => (
                <TableHead
                  key={column}
                  className="text-xs tracking-wider text-muted-foreground uppercase"
                >
                  {column}
                </TableHead>
              ))}
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isPending ? (
              Array.from({ length: 5 }, (_, row) => (
                <TableRow key={row}>
                  {columns.map((column) => (
                    <TableCell key={column} className="py-3">
                      <Skeleton className="h-4 w-full max-w-24" />
                    </TableCell>
                  ))}
                  <TableCell className="py-3" />
                </TableRow>
              ))
            ) : filtered?.length ? (
              filtered.map((session) => (
                <TableRow key={session.pid}>
                  <TableCell className="py-3 font-medium tabular-nums">
                    {session.pid}
                  </TableCell>
                  <TableCell className="py-3 text-muted-foreground">
                    {session.user ?? "—"}
                  </TableCell>
                  <TableCell className="py-3 text-muted-foreground">
                    {session.database ?? "—"}
                  </TableCell>
                  <TableCell className="py-3 text-muted-foreground">
                    {session.backendType}
                  </TableCell>
                  <TableCell className="py-3">
                    {session.state ? (
                      <Badge variant="outline">
                        <StatusDot
                          status={STATE_STATUS[session.state] ?? "neutral"}
                        />
                        {session.state}
                      </Badge>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell className="py-3 text-muted-foreground">
                    {session.waitEvent ?? "—"}
                  </TableCell>
                  <TableCell className="py-3 text-muted-foreground tabular-nums">
                    {session.queryDurationSeconds != null
                      ? formatDuration(session.queryDurationSeconds)
                      : "—"}
                  </TableCell>
                  <TableCell className="max-w-80 truncate py-3 font-mono text-xs text-muted-foreground">
                    {session.query || "—"}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <ActivityRowActions session={session} />
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length + 1}
                  className="py-8 text-center text-muted-foreground"
                >
                  {search || stateFilter !== "all"
                    ? "No sessions match the current filters."
                    : "No other backends connected."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
