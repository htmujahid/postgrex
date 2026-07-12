import { useQuery } from "@tanstack/react-query"

import { indexesQuery } from "@/data/indexes"
import { useSchemaSearch } from "@/hooks/use-schema-search"
import { CreateIndexDrawer } from "@/components/indexes/create-index-drawer"
import { IndexRowActions } from "@/components/indexes/index-row-actions"
import { SchemaSearchToolbar } from "@/components/schema-search-toolbar"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const columns = ["Name", "Table", "Method", "Unique", "Size"]

export function IndexesTable() {
  const { schema, search } = useSchemaSearch()
  const {
    data: indexes,
    isPending,
    error,
  } = useQuery({ ...indexesQuery(schema), enabled: schema !== "" })

  const filtered = indexes?.filter((index) =>
    index.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load indexes</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SchemaSearchToolbar
        searchPlaceholder="Search indexes…"
        actions={<CreateIndexDrawer />}
      />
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
              filtered.map((index) => (
                <TableRow key={`${index.schema}.${index.name}`}>
                  <TableCell className="py-4 font-medium">
                    <div className="flex items-center gap-2">
                      {index.name}
                      {index.primary && (
                        <Badge variant="secondary">primary</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {index.table}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {index.method}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {index.unique ? "yes" : "no"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {index.size}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <IndexRowActions index={index} />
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
                    ? `No indexes match “${search}”.`
                    : `No indexes in schema “${schema}”.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
