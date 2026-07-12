import { useQuery } from "@tanstack/react-query"
import { SearchIcon } from "lucide-react"

import { backupsQuery } from "@/data/backups"
import { useSearchParamState } from "@/hooks/use-search-param-state"
import { formatBytes } from "@/lib/utils"
import { BackupRowActions } from "@/components/backups/backup-row-actions"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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

const columns = ["Name", "Database", "Size", "Created"]

export function BackupsTable() {
  const { data: backups, isPending, error } = useQuery(backupsQuery)
  const [search, setSearch] = useSearchParamState("q")

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load backups</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  const needle = search.trim().toLowerCase()
  const filtered = backups?.filter(
    (backup) =>
      !needle ||
      backup.name.toLowerCase().includes(needle) ||
      backup.database.toLowerCase().includes(needle),
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="relative w-full max-w-xs">
        <SearchIcon className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-8"
          placeholder="Search by name or database…"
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
                    <TableCell key={column} className="py-3">
                      <Skeleton className="h-4 w-full max-w-32" />
                    </TableCell>
                  ))}
                  <TableCell className="py-3" />
                </TableRow>
              ))
            ) : filtered?.length ? (
              filtered.map((backup) => (
                <TableRow key={backup.name}>
                  <TableCell className="py-3 font-medium">{backup.name}</TableCell>
                  <TableCell className="py-3 text-muted-foreground">
                    {backup.database}
                  </TableCell>
                  <TableCell className="py-3 text-muted-foreground tabular-nums">
                    {formatBytes(backup.sizeBytes)}
                  </TableCell>
                  <TableCell className="py-3 text-muted-foreground">
                    {new Date(backup.createdAt).toLocaleString()}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <BackupRowActions backup={backup} />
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
                    ? "No backups match the current filter."
                    : "No backups yet — create one to get started."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
