import { useQuery } from "@tanstack/react-query"

import { operatorFamiliesQuery } from "@/data/operator-families"
import { useSchemaSearch } from "@/hooks/use-schema-search"
import { CreateOperatorFamilyDrawer } from "@/components/operator-families/create-operator-family-drawer"
import { OperatorFamilyRowActions } from "@/components/operator-families/operator-family-row-actions"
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

const columns = ["Name", "Method", "Operators", "Support functions", "Owner"]

export function OperatorFamiliesTable() {
  const { schema, search } = useSchemaSearch()
  const {
    data: families,
    isPending,
    error,
  } = useQuery({ ...operatorFamiliesQuery(schema), enabled: schema !== "" })

  const filtered = families?.filter((family) =>
    family.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load operator families</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SchemaSearchToolbar
        searchPlaceholder="Search operator families…"
        actions={<CreateOperatorFamilyDrawer />}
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
              filtered.map((family) => (
                <TableRow
                  key={`${family.schema}.${family.name}.${family.method}`}
                >
                  <TableCell className="py-4 font-medium">
                    {family.name}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {family.method}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {family.operators}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {family.functions}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {family.owner}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <OperatorFamilyRowActions family={family} />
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
                    ? `No operator families match “${search}”.`
                    : `No operator families in schema “${schema}”.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
