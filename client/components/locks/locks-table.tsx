import { useQuery } from "@tanstack/react-query"
import { SearchIcon } from "lucide-react"

import { locksQuery } from "@/data/locks"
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

const columns = ["PID", "Lock type", "Relation", "Mode", "User", "Status", "Held for"]

export function LocksTable() {
  const { data: locks, isPending, error } = useQuery(locksQuery)
  const [search, setSearch] = useSearchParamState("q")

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load locks</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  const needle = search.trim().toLowerCase()
  const filtered = locks?.filter(
    (lock) =>
      !needle ||
      lock.relation?.toLowerCase().includes(needle) ||
      lock.user?.toLowerCase().includes(needle) ||
      String(lock.pid).includes(needle),
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="relative w-full max-w-xs">
        <SearchIcon className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-8"
          placeholder="Search by relation, user, or PID…"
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
              filtered.map((lock, i) => (
                <TableRow key={`${lock.pid}-${lock.type}-${lock.mode}-${i}`}>
                  <TableCell className="py-3 font-medium tabular-nums">
                    {lock.pid}
                  </TableCell>
                  <TableCell className="py-3 text-muted-foreground">
                    {lock.type}
                  </TableCell>
                  <TableCell className="py-3 text-muted-foreground">
                    {lock.relation ?? "—"}
                  </TableCell>
                  <TableCell className="py-3 font-mono text-xs text-muted-foreground">
                    {lock.mode}
                  </TableCell>
                  <TableCell className="py-3 text-muted-foreground">
                    {lock.user ?? "—"}
                  </TableCell>
                  <TableCell className="py-3">
                    <Badge variant="outline">
                      <StatusDot status={lock.granted ? "good" : "critical"} />
                      {lock.granted ? "granted" : "waiting"}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-3 text-muted-foreground tabular-nums">
                    {lock.durationSeconds != null
                      ? formatDuration(lock.durationSeconds)
                      : "—"}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="py-8 text-center text-muted-foreground"
                >
                  {search ? "No locks match the current filter." : "No locks held."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
