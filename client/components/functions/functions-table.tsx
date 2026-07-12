import { useQuery } from "@tanstack/react-query"

import { functionsQuery } from "@/data/functions"
import { useSchemaSearch } from "@/hooks/use-schema-search"
import { CreateFunctionDrawer } from "@/components/functions/create-function-drawer"
import { FunctionRowActions } from "@/components/functions/function-row-actions"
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

const columns = ["Name", "Arguments", "Returns", "Language", "Security", "Owner"]

export function FunctionsTable() {
  const { schema, search } = useSchemaSearch()
  const {
    data: functions,
    isPending,
    error,
  } = useQuery({ ...functionsQuery(schema), enabled: schema !== "" })

  const filtered = functions?.filter((fn) =>
    fn.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load functions</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SchemaSearchToolbar
        searchPlaceholder="Search functions…"
        actions={<CreateFunctionDrawer />}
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
              filtered.map((fn) => (
                <TableRow key={`${fn.schema}.${fn.name}(${fn.arguments})`}>
                  <TableCell className="py-4 font-medium">{fn.name}</TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {fn.arguments || "—"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {fn.returns}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {fn.language}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {fn.securityDefiner ? "definer" : "invoker"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {fn.owner}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <FunctionRowActions fn={fn} />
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
                    ? `No functions match “${search}”.`
                    : `No functions in schema “${schema}”.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
