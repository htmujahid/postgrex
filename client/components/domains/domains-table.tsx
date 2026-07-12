import { useQuery } from "@tanstack/react-query"

import { domainsQuery } from "@/data/domains"
import { useSchemaSearch } from "@/hooks/use-schema-search"
import { CreateDomainDrawer } from "@/components/domains/create-domain-drawer"
import { DomainRowActions } from "@/components/domains/domain-row-actions"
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
  "Base type",
  "Not null",
  "Default",
  "Checks",
  "Owner",
]

export function DomainsTable() {
  const { schema, search } = useSchemaSearch()
  const {
    data: domains,
    isPending,
    error,
  } = useQuery({ ...domainsQuery(schema), enabled: schema !== "" })

  const filtered = domains?.filter((domain) =>
    domain.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load domains</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SchemaSearchToolbar
        searchPlaceholder="Search domains…"
        actions={<CreateDomainDrawer />}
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
              filtered.map((domain) => (
                <TableRow key={`${domain.schema}.${domain.name}`}>
                  <TableCell className="py-4 font-medium">
                    {domain.name}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {domain.baseType}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {domain.notNull ? "yes" : "no"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {domain.default ?? "—"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {domain.checks?.join(", ") || "—"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {domain.owner}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <DomainRowActions domain={domain} />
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
                    ? `No domains match “${search}”.`
                    : `No domains in schema “${schema}”.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
