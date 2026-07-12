import { useQuery } from "@tanstack/react-query"

import { operatorsQuery } from "@/data/operators"
import { useSchemaSearch } from "@/hooks/use-schema-search"
import { CreateOperatorDrawer } from "@/components/operators/create-operator-drawer"
import { OperatorRowActions } from "@/components/operators/operator-row-actions"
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

const columns = ["Name", "Left type", "Right type", "Result", "Function"]

export function OperatorsTable() {
  const { schema, search } = useSchemaSearch()
  const {
    data: operators,
    isPending,
    error,
  } = useQuery({ ...operatorsQuery(schema), enabled: schema !== "" })

  const filtered = operators?.filter((operator) =>
    operator.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load operators</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SchemaSearchToolbar
        searchPlaceholder="Search operators…"
        actions={<CreateOperatorDrawer />}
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
              filtered.map((operator) => (
                <TableRow
                  key={`${operator.schema}.${operator.name}(${operator.leftType},${operator.rightType})`}
                >
                  <TableCell className="py-4 font-medium">
                    {operator.name}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {operator.leftType ?? "—"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {operator.rightType ?? "—"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {operator.resultType}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {operator.function}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <OperatorRowActions operator={operator} />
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
                    ? `No operators match “${search}”.`
                    : `No operators in schema “${schema}”.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
