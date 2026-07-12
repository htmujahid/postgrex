import { useQuery } from "@tanstack/react-query"

import { conversionsQuery } from "@/data/conversions"
import { useSchemaSearch } from "@/hooks/use-schema-search"
import { CreateConversionDrawer } from "@/components/conversions/create-conversion-drawer"
import { ConversionRowActions } from "@/components/conversions/conversion-row-actions"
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

const columns = ["Name", "From", "To", "Function", "Default", "Owner"]

export function ConversionsTable() {
  const { schema, search } = useSchemaSearch()
  const {
    data: conversions,
    isPending,
    error,
  } = useQuery({ ...conversionsQuery(schema), enabled: schema !== "" })

  const filtered = conversions?.filter((conversion) =>
    conversion.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load conversions</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SchemaSearchToolbar
        searchPlaceholder="Search conversions…"
        actions={<CreateConversionDrawer />}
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
              filtered.map((conversion) => (
                <TableRow key={`${conversion.schema}.${conversion.name}`}>
                  <TableCell className="py-4 font-medium">
                    {conversion.name}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {conversion.forEncoding}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {conversion.toEncoding}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {conversion.function}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {conversion.isDefault ? "yes" : "no"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {conversion.owner}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <ConversionRowActions conversion={conversion} />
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
                    ? `No conversions match “${search}”.`
                    : `No conversions in schema “${schema}”.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
