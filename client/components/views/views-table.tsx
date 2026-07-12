import { useQuery } from "@tanstack/react-query"

import { viewsQuery } from "@/data/views"
import { useSchemaSearch } from "@/hooks/use-schema-search"
import { SchemaSearchToolbar } from "@/components/schema-search-toolbar"
import { CreateViewDrawer } from "@/components/views/create-view-drawer"
import { ViewRowActions } from "@/components/views/view-row-actions"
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

const columns = ["Name", "Owner", "Security invoker", "Comment"]

export function ViewsTable() {
  const { schema, search } = useSchemaSearch()
  const {
    data: views,
    isPending,
    error,
  } = useQuery({ ...viewsQuery(schema), enabled: schema !== "" })

  const filtered = views?.filter((view) =>
    view.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load views</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SchemaSearchToolbar
        searchPlaceholder="Search views…"
        actions={<CreateViewDrawer />}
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
              filtered.map((view) => (
                <TableRow key={`${view.schema}.${view.name}`}>
                  <TableCell className="py-4 font-medium">
                    {view.name}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {view.owner}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {view.securityInvoker ? "yes" : "no"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {view.comment ?? "—"}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <ViewRowActions view={view} />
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
                    ? `No views match “${search}”.`
                    : `No views in schema “${schema}”.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
