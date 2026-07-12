import { useQuery } from "@tanstack/react-query"

import { textSearchConfigurationsQuery } from "@/data/text-search-configurations"
import { useSchemaSearch } from "@/hooks/use-schema-search"
import { CreateTextSearchConfigurationDrawer } from "@/components/text-search-configurations/create-text-search-configuration-drawer"
import { TextSearchConfigurationRowActions } from "@/components/text-search-configurations/text-search-configuration-row-actions"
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

const columns = ["Name", "Parser", "Owner", "Comment"]

export function TextSearchConfigurationsTable() {
  const { schema, search } = useSchemaSearch()
  const {
    data: configurations,
    isPending,
    error,
  } = useQuery({
    ...textSearchConfigurationsQuery(schema),
    enabled: schema !== "",
  })

  const filtered = configurations?.filter((configuration) =>
    configuration.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load text search configurations</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SchemaSearchToolbar
        searchPlaceholder="Search configurations…"
        actions={<CreateTextSearchConfigurationDrawer />}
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
              filtered.map((configuration) => (
                <TableRow
                  key={`${configuration.schema}.${configuration.name}`}
                >
                  <TableCell className="py-4 font-medium">
                    {configuration.name}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {configuration.parser}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {configuration.owner}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {configuration.comment ?? "—"}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <TextSearchConfigurationRowActions
                      configuration={configuration}
                    />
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
                    ? `No text search configurations match “${search}”.`
                    : `No text search configurations in schema “${schema}”.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
