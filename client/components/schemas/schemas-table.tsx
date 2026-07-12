import { useQuery } from "@tanstack/react-query"
import { SearchIcon } from "lucide-react"

import { useSearchParamState } from "@/hooks/use-search-param-state"

import { schemasQuery } from "@/data/schemas"
import { CreateSchemaDrawer } from "@/components/schemas/create-schema-drawer"
import { SchemaRowActions } from "@/components/schemas/schema-row-actions"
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

const columns = ["Name", "Owner", "Comment"]

export function SchemasTable() {
  const { data: schemas, isPending, error } = useQuery(schemasQuery)
  const [search, setSearch] = useSearchParamState("q")

  const filtered = schemas?.filter((schema) =>
    schema.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load schemas</AlertTitle>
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
            placeholder="Search schemas…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <CreateSchemaDrawer />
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
              filtered.map((schema) => (
                <TableRow key={schema.name}>
                  <TableCell className="py-4 font-medium">
                    <div className="flex items-center gap-2">
                      {schema.name}
                      {schema.isCurrent && (
                        <Badge variant="secondary">current</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {schema.owner}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {schema.comment ?? "—"}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <SchemaRowActions schema={schema} />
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
                    ? `No schemas match “${search}”.`
                    : "No schemas in this database."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
