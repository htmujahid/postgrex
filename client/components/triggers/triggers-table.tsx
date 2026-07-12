import { useQuery } from "@tanstack/react-query"

import { triggersQuery } from "@/data/triggers"
import { useSchemaSearch } from "@/hooks/use-schema-search"
import { CreateTriggerDrawer } from "@/components/triggers/create-trigger-drawer"
import { TriggerRowActions } from "@/components/triggers/trigger-row-actions"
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

const columns = [
  "Name",
  "Table",
  "Timing",
  "Events",
  "Level",
  "Status",
  "Function",
]

export function TriggersTable() {
  const { schema, search } = useSchemaSearch()
  const {
    data: triggers,
    isPending,
    error,
  } = useQuery({ ...triggersQuery(schema), enabled: schema !== "" })

  const filtered = triggers?.filter((trigger) =>
    trigger.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load triggers</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SchemaSearchToolbar
        searchPlaceholder="Search triggers…"
        actions={<CreateTriggerDrawer />}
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
              filtered.map((trigger) => (
                <TableRow
                  key={`${trigger.schema}.${trigger.table}.${trigger.name}`}
                >
                  <TableCell className="py-4 font-medium">
                    {trigger.name}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {trigger.schema}.{trigger.table}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {trigger.timing}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {trigger.events}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {trigger.level}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {trigger.enabled}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {trigger.function}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <TriggerRowActions trigger={trigger} />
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
                    ? `No triggers match “${search}”.`
                    : `No triggers in schema “${schema}”.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
