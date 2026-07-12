import { useQuery } from "@tanstack/react-query"

import { collationsQuery } from "@/data/collations"
import { useSchemaSearch } from "@/hooks/use-schema-search"
import { CreateCollationDrawer } from "@/components/collations/create-collation-drawer"
import { CollationRowActions } from "@/components/collations/collation-row-actions"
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

const columns = ["Name", "Provider", "Locale", "Deterministic", "Owner"]

export function CollationsTable() {
  const { schema, search } = useSchemaSearch()
  const {
    data: collations,
    isPending,
    error,
  } = useQuery({ ...collationsQuery(schema), enabled: schema !== "" })

  const filtered = collations?.filter((collation) =>
    collation.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load collations</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SchemaSearchToolbar
        searchPlaceholder="Search collations…"
        actions={<CreateCollationDrawer />}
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
              filtered.map((collation) => (
                <TableRow key={`${collation.schema}.${collation.name}`}>
                  <TableCell className="py-4 font-medium">
                    {collation.name}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {collation.provider}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {collation.locale ?? "—"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {collation.deterministic ? "yes" : "no"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {collation.owner}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <CollationRowActions collation={collation} />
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
                    ? `No collations match “${search}”.`
                    : `No collations in schema “${schema}”.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
