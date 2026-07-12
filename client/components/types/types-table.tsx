import { useQuery } from "@tanstack/react-query"

import { typesQuery, type TypeInfo } from "@/data/types"
import { useSchemaSearch } from "@/hooks/use-schema-search"
import { CreateTypeDrawer } from "@/components/types/create-type-drawer"
import { TypeRowActions } from "@/components/types/type-row-actions"
import { SchemaSearchToolbar } from "@/components/schema-search-toolbar"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const columns = ["Name", "Kind", "Details", "Owner"]

function typeDetails(type: TypeInfo): string {
  if (type.kind === "enum") {
    return type.labels?.join(", ") || "—"
  }
  if (type.kind === "composite") {
    const count = type.attributes?.length ?? 0
    return `${count} attribute${count === 1 ? "" : "s"}`
  }
  return type.subtype ?? "—"
}

export function TypesTable() {
  const { schema, search } = useSchemaSearch()
  const {
    data: types,
    isPending,
    error,
  } = useQuery({ ...typesQuery(schema), enabled: schema !== "" })

  const filtered = types?.filter((type) =>
    type.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load types</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SchemaSearchToolbar
        searchPlaceholder="Search types…"
        actions={<CreateTypeDrawer />}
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
              filtered.map((type) => (
                <TableRow key={`${type.schema}.${type.name}`}>
                  <TableCell className="py-4 font-medium">
                    {type.name}
                  </TableCell>
                  <TableCell className="py-4">
                    <Badge variant="outline">{type.kind}</Badge>
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {typeDetails(type)}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {type.owner}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <TypeRowActions type={type} />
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
                    ? `No types match “${search}”.`
                    : `No types in schema “${schema}”.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
