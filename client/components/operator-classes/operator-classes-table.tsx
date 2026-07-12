import { useQuery } from "@tanstack/react-query"

import { operatorClassesQuery } from "@/data/operator-classes"
import { useSchemaSearch } from "@/hooks/use-schema-search"
import { CreateOperatorClassDrawer } from "@/components/operator-classes/create-operator-class-drawer"
import { OperatorClassRowActions } from "@/components/operator-classes/operator-class-row-actions"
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

const columns = ["Name", "Method", "Input type", "Default", "Family", "Owner"]

export function OperatorClassesTable() {
  const { schema, search } = useSchemaSearch()
  const {
    data: operatorClasses,
    isPending,
    error,
  } = useQuery({ ...operatorClassesQuery(schema), enabled: schema !== "" })

  const filtered = operatorClasses?.filter((operatorClass) =>
    operatorClass.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load operator classes</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SchemaSearchToolbar
        searchPlaceholder="Search operator classes…"
        actions={<CreateOperatorClassDrawer />}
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
              filtered.map((operatorClass) => (
                <TableRow
                  key={`${operatorClass.schema}.${operatorClass.name}.${operatorClass.method}`}
                >
                  <TableCell className="py-4 font-medium">
                    {operatorClass.name}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {operatorClass.method}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {operatorClass.inputType}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {operatorClass.isDefault ? "yes" : "no"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {operatorClass.family}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {operatorClass.owner}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <OperatorClassRowActions operatorClass={operatorClass} />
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
                    ? `No operator classes match “${search}”.`
                    : `No operator classes in schema “${schema}”.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
