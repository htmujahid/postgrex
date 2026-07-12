import { useQuery } from "@tanstack/react-query"
import { SearchIcon } from "lucide-react"

import { connectionsQuery } from "@/data/connections"
import { useSearchParamState } from "@/hooks/use-search-param-state"
import { formatDuration } from "@/lib/utils"
import { StatusDot } from "@/components/status-dot"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const columns = [
  "Database",
  "User",
  "Total",
  "Active",
  "Idle",
  "Idle in txn",
  "Waiting",
  "Oldest connection",
]

export function ConnectionsTable() {
  const { data: groups, isPending, error } = useQuery(connectionsQuery)
  const [search, setSearch] = useSearchParamState("q")

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load connections</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  const needle = search.trim().toLowerCase()
  const filtered = groups?.filter(
    (group) =>
      !needle ||
      group.database.toLowerCase().includes(needle) ||
      group.user?.toLowerCase().includes(needle),
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="relative w-full max-w-xs">
        <SearchIcon className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-8"
          placeholder="Search by database or user…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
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
                </TableRow>
              ))
            ) : filtered?.length ? (
              filtered.map((group) => {
                const ageSeconds = group.oldestBackendStart
                  ? (Date.now() - new Date(group.oldestBackendStart).getTime()) / 1000
                  : null
                return (
                  <TableRow key={`${group.database}-${group.user}`}>
                    <TableCell className="py-3 font-medium">
                      {group.database}
                    </TableCell>
                    <TableCell className="py-3 text-muted-foreground">
                      {group.user ?? "—"}
                    </TableCell>
                    <TableCell className="py-3 tabular-nums">{group.total}</TableCell>
                    <TableCell className="py-3 text-muted-foreground tabular-nums">
                      {group.active}
                    </TableCell>
                    <TableCell className="py-3 text-muted-foreground tabular-nums">
                      {group.idle}
                    </TableCell>
                    <TableCell className="py-3 tabular-nums">
                      {group.idleInTransaction > 0 ? (
                        <Badge variant="outline">
                          <StatusDot status="warning" />
                          {group.idleInTransaction}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">0</span>
                      )}
                    </TableCell>
                    <TableCell className="py-3 text-muted-foreground tabular-nums">
                      {group.waiting}
                    </TableCell>
                    <TableCell className="py-3 text-muted-foreground tabular-nums">
                      {ageSeconds != null ? formatDuration(ageSeconds) : "—"}
                    </TableCell>
                  </TableRow>
                )
              })
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="py-8 text-center text-muted-foreground"
                >
                  {search
                    ? "No connections match the current filter."
                    : "No other connections."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
