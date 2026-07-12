import { useQuery } from "@tanstack/react-query"
import { SearchIcon } from "lucide-react"

import { useSearchParamState } from "@/hooks/use-search-param-state"

import { castsQuery } from "@/data/casts"
import { CreateCastDrawer } from "@/components/casts/create-cast-drawer"
import { CastRowActions } from "@/components/casts/cast-row-actions"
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

const columns = ["Source", "Target", "Method", "Function", "Context"]

export function CastsTable() {
  const { data: casts, isPending, error } = useQuery(castsQuery)
  const [search, setSearch] = useSearchParamState("q")

  const filtered = casts?.filter((cast) =>
    `${cast.source} ${cast.target}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load casts</AlertTitle>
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
            placeholder="Search casts…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <CreateCastDrawer />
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
              filtered.map((cast) => (
                <TableRow key={`${cast.source}→${cast.target}`}>
                  <TableCell className="py-4 font-medium">
                    {cast.source}
                  </TableCell>
                  <TableCell className="py-4 font-medium">
                    {cast.target}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {cast.method}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {cast.function ?? "—"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {cast.context}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <CastRowActions cast={cast} />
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
                    ? `No casts match “${search}”.`
                    : "No user-defined casts in this database."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
