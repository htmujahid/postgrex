import { useQuery } from "@tanstack/react-query"
import { SearchIcon } from "lucide-react"

import { useSearchParamState } from "@/hooks/use-search-param-state"

import { tablespacesQuery } from "@/data/tablespaces"
import { CreateTablespaceDrawer } from "@/components/tablespaces/create-tablespace-drawer"
import { TablespaceRowActions } from "@/components/tablespaces/tablespace-row-actions"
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

const columns = ["Name", "Owner", "Location", "Size", "Options"]

export function TablespacesTable() {
  const { data: tablespaces, isPending, error } = useQuery(tablespacesQuery)
  const [search, setSearch] = useSearchParamState("q")

  const filtered = tablespaces?.filter((tablespace) =>
    tablespace.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load tablespaces</AlertTitle>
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
            placeholder="Search tablespaces…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <CreateTablespaceDrawer />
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
              filtered.map((tablespace) => (
                <TableRow key={tablespace.name}>
                  <TableCell className="py-4 font-medium">
                    <div className="flex items-center gap-2">
                      {tablespace.name}
                      {tablespace.isSystem && (
                        <Badge variant="secondary">system</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {tablespace.owner}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {tablespace.location || "(data directory)"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {tablespace.size}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {tablespace.options?.join(", ") ?? "—"}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <TablespaceRowActions tablespace={tablespace} />
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length + 1}
                  className="py-8 text-center text-muted-foreground"
                >
                  {search
                    ? `No tablespaces match “${search}”.`
                    : "No tablespaces in this cluster."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
