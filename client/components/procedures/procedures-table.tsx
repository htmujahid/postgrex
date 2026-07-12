import { useQuery } from "@tanstack/react-query"

import { proceduresQuery } from "@/data/procedures"
import { useSchemaSearch } from "@/hooks/use-schema-search"
import { CreateProcedureDrawer } from "@/components/procedures/create-procedure-drawer"
import { ProcedureRowActions } from "@/components/procedures/procedure-row-actions"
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

const columns = ["Name", "Arguments", "Language", "Security", "Owner"]

export function ProceduresTable() {
  const { schema, search } = useSchemaSearch()
  const {
    data: procedures,
    isPending,
    error,
  } = useQuery({ ...proceduresQuery(schema), enabled: schema !== "" })

  const filtered = procedures?.filter((procedure) =>
    procedure.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load procedures</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SchemaSearchToolbar
        searchPlaceholder="Search procedures…"
        actions={<CreateProcedureDrawer />}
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
              filtered.map((procedure) => (
                <TableRow
                  key={`${procedure.schema}.${procedure.name}(${procedure.arguments})`}
                >
                  <TableCell className="py-4 font-medium">
                    {procedure.name}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {procedure.arguments || "—"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {procedure.language}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {procedure.securityDefiner ? "definer" : "invoker"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {procedure.owner}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <ProcedureRowActions procedure={procedure} />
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
                    ? `No procedures match “${search}”.`
                    : `No procedures in schema “${schema}”.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
