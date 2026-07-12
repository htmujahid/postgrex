import { useQuery } from "@tanstack/react-query"
import { SearchIcon } from "lucide-react"

import { useSearchParamState } from "@/hooks/use-search-param-state"

import { databasesQuery } from "@/data/databases"
import { CreateDatabaseDrawer } from "@/components/databases/create-database-drawer"
import { DatabaseRowActions } from "@/components/databases/database-row-actions"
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
  "Name",
  "Owner",
  "Encoding",
  "Collation",
  "Tablespace",
  "Connections",
  "Size",
]

export function DatabasesTable() {
  const { data: databases, isPending, error } = useQuery(databasesQuery)
  const [search, setSearch] = useSearchParamState("q")

  const filtered = databases?.filter((db) =>
    db.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load databases</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <div className="relative w-full max-w-xs">
          <SearchIcon className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-8"
            placeholder="Search databases…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <CreateDatabaseDrawer />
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
              Array.from({ length: 3 }, (_, row) => (
                <TableRow key={row}>
                  {columns.map((column) => (
                    <TableCell key={column} className="py-4">
                      <Skeleton className="h-4 w-full max-w-24" />
                    </TableCell>
                  ))}
                  <TableCell className="py-4" />
                </TableRow>
              ))
            ) : filtered?.length ? (
              filtered.map((db) => (
                <TableRow key={db.name}>
                  <TableCell className="py-4 font-medium">
                    <div className="flex items-center gap-2">
                      {db.name}
                      {db.isCurrent && (
                        <Badge variant="secondary">current</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {db.owner}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {db.encoding}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {db.collation}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {db.tablespace}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {db.connectionLimit === -1
                      ? db.connections
                      : `${db.connections} / ${db.connectionLimit}`}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {db.size ?? "—"}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <DatabaseRowActions database={db} />
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length + 1}
                  className="py-8 text-center text-muted-foreground"
                >
                  No databases match “{search}”.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
