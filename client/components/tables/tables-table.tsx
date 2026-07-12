import { useQuery } from "@tanstack/react-query"

import { tablesQuery } from "@/data/tables"
import { useSchemaSearch } from "@/hooks/use-schema-search"
import { SchemaSearchToolbar } from "@/components/schema-search-toolbar"
import { CreateTableDrawer } from "@/components/tables/create-table-drawer"
import { TableRowActions } from "@/components/tables/table-row-actions"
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

const columns = ["Name", "Owner", "Kind", "Rows (est.)", "Size"]

export function TablesTable() {
  const { schema, search } = useSchemaSearch()
  const {
    data: tables,
    isPending,
    error,
  } = useQuery({ ...tablesQuery(schema), enabled: schema !== "" })

  const filtered = tables?.filter((table) =>
    table.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load tables</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SchemaSearchToolbar
        searchPlaceholder="Search tables…"
        actions={<CreateTableDrawer />}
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
              filtered.map((table) => (
                <TableRow key={`${table.schema}.${table.name}`}>
                  <TableCell className="py-4 font-medium">
                    <div className="flex items-center gap-2">
                      {table.name}
                      {table.kind === "partitioned" && (
                        <Badge variant="secondary">partitioned</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {table.owner}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {table.kind}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {table.rowEstimate.toLocaleString()}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {table.size}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <TableRowActions table={table} />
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
                    ? `No tables match “${search}”.`
                    : `No tables in schema “${schema}”.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
