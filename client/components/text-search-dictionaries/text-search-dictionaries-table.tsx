import { useQuery } from "@tanstack/react-query"

import { textSearchDictionariesQuery } from "@/data/text-search-dictionaries"
import { useSchemaSearch } from "@/hooks/use-schema-search"
import { CreateTextSearchDictionaryDrawer } from "@/components/text-search-dictionaries/create-text-search-dictionary-drawer"
import { TextSearchDictionaryRowActions } from "@/components/text-search-dictionaries/text-search-dictionary-row-actions"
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

const columns = ["Name", "Template", "Options", "Owner"]

export function TextSearchDictionariesTable() {
  const { schema, search } = useSchemaSearch()
  const {
    data: dictionaries,
    isPending,
    error,
  } = useQuery({
    ...textSearchDictionariesQuery(schema),
    enabled: schema !== "",
  })

  const filtered = dictionaries?.filter((dictionary) =>
    dictionary.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load text search dictionaries</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SchemaSearchToolbar
        searchPlaceholder="Search dictionaries…"
        actions={<CreateTextSearchDictionaryDrawer />}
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
              filtered.map((dictionary) => (
                <TableRow key={`${dictionary.schema}.${dictionary.name}`}>
                  <TableCell className="py-4 font-medium">
                    {dictionary.name}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {dictionary.template}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {dictionary.options ?? "—"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {dictionary.owner}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <TextSearchDictionaryRowActions dictionary={dictionary} />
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
                    ? `No text search dictionaries match “${search}”.`
                    : `No text search dictionaries in schema “${schema}”.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
