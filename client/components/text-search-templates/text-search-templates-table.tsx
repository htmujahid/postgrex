import { useQuery } from "@tanstack/react-query"

import { textSearchTemplatesQuery } from "@/data/text-search-templates"
import { useSchemaSearch } from "@/hooks/use-schema-search"
import { CreateTextSearchTemplateDrawer } from "@/components/text-search-templates/create-text-search-template-drawer"
import { TextSearchTemplateRowActions } from "@/components/text-search-templates/text-search-template-row-actions"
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

const columns = ["Name", "Init", "Lexize"]

export function TextSearchTemplatesTable() {
  const { schema, search } = useSchemaSearch()
  const {
    data: templates,
    isPending,
    error,
  } = useQuery({
    ...textSearchTemplatesQuery(schema),
    enabled: schema !== "",
  })

  const filtered = templates?.filter((template) =>
    template.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load text search templates</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SchemaSearchToolbar
        searchPlaceholder="Search templates…"
        actions={<CreateTextSearchTemplateDrawer />}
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
              filtered.map((template) => (
                <TableRow key={`${template.schema}.${template.name}`}>
                  <TableCell className="py-4 font-medium">
                    {template.name}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {template.init ?? "—"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {template.lexize}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <TextSearchTemplateRowActions template={template} />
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
                    ? `No text search templates match “${search}”.`
                    : `No text search templates in schema “${schema}”.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
