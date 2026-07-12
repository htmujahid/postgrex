import { useQuery } from "@tanstack/react-query"

import { aggregatesQuery } from "@/data/aggregates"
import { useSchemaSearch } from "@/hooks/use-schema-search"
import { CreateAggregateDrawer } from "@/components/aggregates/create-aggregate-drawer"
import { AggregateRowActions } from "@/components/aggregates/aggregate-row-actions"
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

const columns = ["Name", "Arguments", "State type", "Transition fn", "Owner"]

export function AggregatesTable() {
  const { schema, search } = useSchemaSearch()
  const {
    data: aggregates,
    isPending,
    error,
  } = useQuery({ ...aggregatesQuery(schema), enabled: schema !== "" })

  const filtered = aggregates?.filter((aggregate) =>
    aggregate.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load aggregates</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SchemaSearchToolbar
        searchPlaceholder="Search aggregates…"
        actions={<CreateAggregateDrawer />}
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
              filtered.map((aggregate) => (
                <TableRow
                  key={`${aggregate.schema}.${aggregate.name}(${aggregate.arguments})`}
                >
                  <TableCell className="py-4 font-medium">
                    {aggregate.name}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {aggregate.arguments || "*"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {aggregate.stateType}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {aggregate.transitionFunction}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {aggregate.owner}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <AggregateRowActions aggregate={aggregate} />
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
                    ? `No aggregates match “${search}”.`
                    : `No aggregates in schema “${schema}”.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
