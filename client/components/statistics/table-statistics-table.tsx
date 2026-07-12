import { useQuery } from "@tanstack/react-query"
import { SearchIcon } from "lucide-react"

import { tableStatisticsQuery } from "@/data/statistics"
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
  "Table",
  "Seq scans",
  "Idx scans",
  "Live tuples",
  "Dead tuples",
  "Last vacuum",
  "Last analyze",
]

function needsVacuum(live: number, dead: number): boolean {
  return dead > 1_000 && dead > live * 0.2
}

export function TableStatisticsTable() {
  const { data: tables, isPending, error } = useQuery(tableStatisticsQuery)
  const [search, setSearch] = useSearchParamState("q")

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load table statistics</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  const needle = search.trim().toLowerCase()
  const filtered = tables?.filter(
    (table) =>
      !needle ||
      table.table.toLowerCase().includes(needle) ||
      table.schema.toLowerCase().includes(needle),
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="relative w-full max-w-xs">
        <SearchIcon className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-8"
          placeholder="Search tables…"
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
              filtered.map((table) => (
                <TableRow key={`${table.schema}.${table.table}`}>
                  <TableCell className="py-3 font-medium">
                    {table.schema}.{table.table}
                  </TableCell>
                  <TableCell className="py-3 text-muted-foreground tabular-nums">
                    {table.seqScan.toLocaleString()}
                  </TableCell>
                  <TableCell className="py-3 text-muted-foreground tabular-nums">
                    {table.idxScan.toLocaleString()}
                  </TableCell>
                  <TableCell className="py-3 text-muted-foreground tabular-nums">
                    {table.liveTuples.toLocaleString()}
                  </TableCell>
                  <TableCell className="py-3 tabular-nums">
                    {needsVacuum(table.liveTuples, table.deadTuples) ? (
                      <Badge variant="outline">
                        <StatusDot status="warning" />
                        {table.deadTuples.toLocaleString()}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground">
                        {table.deadTuples.toLocaleString()}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="py-3 text-muted-foreground">
                    {table.vacuumAgoSeconds != null
                      ? `${formatDuration(table.vacuumAgoSeconds)} ago`
                      : "never"}
                  </TableCell>
                  <TableCell className="py-3 text-muted-foreground">
                    {table.analyzeAgoSeconds != null
                      ? `${formatDuration(table.analyzeAgoSeconds)} ago`
                      : "never"}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="py-8 text-center text-muted-foreground"
                >
                  {search
                    ? "No tables match the current filter."
                    : "No user tables in this database."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
