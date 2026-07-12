import { useQuery } from "@tanstack/react-query"

import { textSearchParsersQuery } from "@/data/text-search-parsers"
import { useSchemaSearch } from "@/hooks/use-schema-search"
import { CreateTextSearchParserDrawer } from "@/components/text-search-parsers/create-text-search-parser-drawer"
import { TextSearchParserRowActions } from "@/components/text-search-parsers/text-search-parser-row-actions"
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

const columns = ["Name", "Start", "Get token", "End", "Lextypes"]

export function TextSearchParsersTable() {
  const { schema, search } = useSchemaSearch()
  const {
    data: parsers,
    isPending,
    error,
  } = useQuery({
    ...textSearchParsersQuery(schema),
    enabled: schema !== "",
  })

  const filtered = parsers?.filter((parser) =>
    parser.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load text search parsers</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SchemaSearchToolbar
        searchPlaceholder="Search parsers…"
        actions={<CreateTextSearchParserDrawer />}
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
              filtered.map((parser) => (
                <TableRow key={`${parser.schema}.${parser.name}`}>
                  <TableCell className="py-4 font-medium">
                    {parser.name}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {parser.start}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {parser.gettoken}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {parser.end}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {parser.lextypes}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <TextSearchParserRowActions parser={parser} />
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
                    ? `No text search parsers match “${search}”.`
                    : `No text search parsers in schema “${schema}”.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
