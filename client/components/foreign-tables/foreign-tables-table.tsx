import { useQuery } from "@tanstack/react-query"

import { foreignTablesQuery } from "@/data/foreign-tables"
import { useSchemaSearch } from "@/hooks/use-schema-search"
import { SchemaSearchToolbar } from "@/components/schema-search-toolbar"
import { CreateForeignTableDrawer } from "@/components/foreign-tables/create-foreign-table-drawer"
import { ForeignTableRowActions } from "@/components/foreign-tables/foreign-table-row-actions"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const columns = ["Name", "Server", "Owner", "Options"]

export function ForeignTablesTable() {
  const { schema, search } = useSchemaSearch()
  const {
    data: foreignTables,
    isPending,
    error,
  } = useQuery({ ...foreignTablesQuery(schema), enabled: schema !== "" })

  const filtered = foreignTables?.filter((foreignTable) =>
    foreignTable.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load foreign tables</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SchemaSearchToolbar
        searchPlaceholder="Search foreign tables…"
        actions={<CreateForeignTableDrawer />}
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
              filtered.map((foreignTable) => (
                <TableRow key={`${foreignTable.schema}.${foreignTable.name}`}>
                  <TableCell className="py-4 font-medium">
                    {foreignTable.name}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {foreignTable.server}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {foreignTable.owner}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {foreignTable.options?.join(", ") ?? "—"}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <ForeignTableRowActions foreignTable={foreignTable} />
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
                    ? `No foreign tables match “${search}”.`
                    : `No foreign tables in schema “${schema}”.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
