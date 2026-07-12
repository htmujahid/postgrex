import { useQuery } from "@tanstack/react-query"

import { statisticsObjectsQuery } from "@/data/statistics-objects"
import { useSchemaSearch } from "@/hooks/use-schema-search"
import { CreateStatisticsObjectDrawer } from "@/components/statistics-objects/create-statistics-object-drawer"
import { StatisticsObjectRowActions } from "@/components/statistics-objects/statistics-object-row-actions"
import { SchemaSearchToolbar } from "@/components/schema-search-toolbar"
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

const columns = ["Name", "Table", "Columns", "Kinds", "Owner"]

export function StatisticsObjectsTable() {
  const { schema, search } = useSchemaSearch()
  const {
    data: statisticsObjects,
    isPending,
    error,
  } = useQuery({ ...statisticsObjectsQuery(schema), enabled: schema !== "" })

  const filtered = statisticsObjects?.filter((statisticsObject) =>
    statisticsObject.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load statistics objects</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SchemaSearchToolbar
        searchPlaceholder="Search statistics…"
        actions={<CreateStatisticsObjectDrawer />}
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
              filtered.map((statisticsObject) => (
                <TableRow
                  key={`${statisticsObject.schema}.${statisticsObject.name}`}
                >
                  <TableCell className="py-4 font-medium">
                    {statisticsObject.name}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {statisticsObject.table}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {statisticsObject.columns.join(", ") || "—"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {statisticsObject.kinds.join(", ") || "all"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {statisticsObject.owner}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <StatisticsObjectRowActions
                      statisticsObject={statisticsObject}
                    />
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
                    ? `No statistics objects match “${search}”.`
                    : `No statistics objects in schema “${schema}”.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
