import { useQuery } from "@tanstack/react-query"

import { sequencesQuery } from "@/data/sequences"
import { useSchemaSearch } from "@/hooks/use-schema-search"
import { CreateSequenceDrawer } from "@/components/sequences/create-sequence-drawer"
import { SequenceRowActions } from "@/components/sequences/sequence-row-actions"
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

const columns = ["Name", "Owner", "Type", "Start", "Increment", "Last value"]

export function SequencesTable() {
  const { schema, search } = useSchemaSearch()
  const {
    data: sequences,
    isPending,
    error,
  } = useQuery({ ...sequencesQuery(schema), enabled: schema !== "" })

  const filtered = sequences?.filter((sequence) =>
    sequence.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load sequences</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SchemaSearchToolbar
        searchPlaceholder="Search sequences…"
        actions={<CreateSequenceDrawer />}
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
              filtered.map((sequence) => (
                <TableRow key={`${sequence.schema}.${sequence.name}`}>
                  <TableCell className="py-4 font-medium">
                    {sequence.name}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {sequence.owner}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {sequence.dataType}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {sequence.startValue}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {sequence.incrementBy}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {sequence.lastValue ?? "—"}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <SequenceRowActions sequence={sequence} />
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
                    ? `No sequences match “${search}”.`
                    : `No sequences in schema “${schema}”.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
