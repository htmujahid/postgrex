import { useQuery } from "@tanstack/react-query"

import { policiesQuery } from "@/data/policies"
import { useSchemaSearch } from "@/hooks/use-schema-search"
import { CreatePolicyDrawer } from "@/components/policies/create-policy-drawer"
import { PolicyRowActions } from "@/components/policies/policy-row-actions"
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

const columns = ["Name", "Table", "Command", "Type", "Roles", "Using"]

export function PoliciesTable() {
  const { schema, search } = useSchemaSearch()
  const {
    data: policies,
    isPending,
    error,
  } = useQuery({ ...policiesQuery(schema), enabled: schema !== "" })

  const filtered = policies?.filter((policy) =>
    policy.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load policies</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SchemaSearchToolbar
        searchPlaceholder="Search policies…"
        actions={<CreatePolicyDrawer />}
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
              filtered.map((policy) => (
                <TableRow
                  key={`${policy.schema}.${policy.table}.${policy.name}`}
                >
                  <TableCell className="py-4 font-medium">
                    {policy.name}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {policy.schema}.{policy.table}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {policy.command}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {policy.permissive ? "permissive" : "restrictive"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {policy.roles.join(", ") || "PUBLIC"}
                  </TableCell>
                  <TableCell className="max-w-64 truncate py-4 text-muted-foreground">
                    {policy.using ?? "—"}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <PolicyRowActions policy={policy} />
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
                    ? `No policies match “${search}”.`
                    : `No policies in schema “${schema}”.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
