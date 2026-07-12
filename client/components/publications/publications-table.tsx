import { useQuery } from "@tanstack/react-query"
import { SearchIcon } from "lucide-react"

import { useSearchParamState } from "@/hooks/use-search-param-state"

import { publicationsQuery } from "@/data/publications"
import { enabledOperations } from "@/lib/sql/publication"
import { CreatePublicationDrawer } from "@/components/publications/create-publication-drawer"
import { PublicationRowActions } from "@/components/publications/publication-row-actions"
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

const columns = [
  "Name",
  "All tables",
  "Operations",
  "Via root",
  "Tables",
  "Owner",
]

export function PublicationsTable() {
  const { data: publications, isPending, error } = useQuery(publicationsQuery)
  const [search, setSearch] = useSearchParamState("q")

  const filtered = publications?.filter((publication) =>
    publication.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load publications</AlertTitle>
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
            placeholder="Search publications…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <CreatePublicationDrawer />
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
              filtered.map((publication) => (
                <TableRow key={publication.name}>
                  <TableCell className="py-4 font-medium">
                    {publication.name}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {publication.allTables ? "yes" : "no"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {enabledOperations(publication).join(", ") || "—"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {publication.viaPartitionRoot ? "yes" : "no"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {publication.allTables
                      ? "all"
                      : String(publication.tables.length)}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {publication.owner}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <PublicationRowActions publication={publication} />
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
                    ? `No publications match “${search}”.`
                    : "No publications in this database."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
