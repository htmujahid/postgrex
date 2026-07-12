import { useQuery } from "@tanstack/react-query"
import { SearchIcon } from "lucide-react"

import { useSearchParamState } from "@/hooks/use-search-param-state"

import { accessMethodsQuery } from "@/data/access-methods"
import { CreateAccessMethodDrawer } from "@/components/access-methods/create-access-method-drawer"
import { AccessMethodRowActions } from "@/components/access-methods/access-method-row-actions"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const columns = ["Name", "Type", "Handler"]

export function AccessMethodsTable() {
  const { data: accessMethods, isPending, error } = useQuery(accessMethodsQuery)
  const [search, setSearch] = useSearchParamState("q")

  const filtered = accessMethods?.filter((accessMethod) =>
    accessMethod.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load access methods</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <div className="relative w-full max-w-xs">
          <SearchIcon className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-8"
            placeholder="Search access methods…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <CreateAccessMethodDrawer />
      </div>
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
              filtered.map((accessMethod) => (
                <TableRow key={accessMethod.name}>
                  <TableCell className="py-4 font-medium">
                    <div className="flex items-center gap-2">
                      {accessMethod.name}
                      {accessMethod.isSystem && (
                        <Badge variant="secondary">system</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {accessMethod.type}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {accessMethod.handler}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <AccessMethodRowActions accessMethod={accessMethod} />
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
                    ? `No access methods match “${search}”.`
                    : "No access methods in this database."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
