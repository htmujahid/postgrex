import { useQuery } from "@tanstack/react-query"

import { rulesQuery } from "@/data/rules"
import { useSchemaSearch } from "@/hooks/use-schema-search"
import { CreateRuleDrawer } from "@/components/rules/create-rule-drawer"
import { RuleRowActions } from "@/components/rules/rule-row-actions"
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

const columns = ["Name", "Table", "Event", "Instead"]

export function RulesTable() {
  const { schema, search } = useSchemaSearch()
  const {
    data: rules,
    isPending,
    error,
  } = useQuery({ ...rulesQuery(schema), enabled: schema !== "" })

  const filtered = rules?.filter((rule) =>
    rule.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load rules</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SchemaSearchToolbar
        searchPlaceholder="Search rules…"
        actions={<CreateRuleDrawer />}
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
              filtered.map((rule) => (
                <TableRow key={`${rule.schema}.${rule.table}.${rule.name}`}>
                  <TableCell className="py-4 font-medium">
                    {rule.name}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {rule.schema}.{rule.table}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {rule.event}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {rule.instead ? "yes" : "no"}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <RuleRowActions rule={rule} />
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
                    ? `No rules match “${search}”.`
                    : `No rules in schema “${schema}”.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
