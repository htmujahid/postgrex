import { useQuery } from "@tanstack/react-query"
import { SearchIcon } from "lucide-react"

import { useSearchParamState } from "@/hooks/use-search-param-state"

import { rolesQuery } from "@/data/roles"
import { CreateRoleDrawer } from "@/components/roles/create-role-drawer"
import { RoleRowActions } from "@/components/roles/role-row-actions"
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

const columns = ["Name", "Connection limit", "Valid until", "Member of"]

export function RolesTable() {
  const { data: roles, isPending, error } = useQuery(rolesQuery)
  const [search, setSearch] = useSearchParamState("q")

  const filtered = roles?.filter((role) =>
    role.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load roles</AlertTitle>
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
            placeholder="Search roles…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <CreateRoleDrawer />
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
              filtered.map((role) => (
                <TableRow key={role.name}>
                  <TableCell className="py-4 font-medium">
                    <div className="flex items-center gap-2">
                      {role.name}
                      {role.isCurrent && (
                        <Badge variant="secondary">current</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {role.connectionLimit === -1 ? "—" : role.connectionLimit}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {role.validUntil ?? "—"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {role.memberOf.join(", ") || "—"}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <RoleRowActions role={role} />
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
                    ? `No roles match “${search}”.`
                    : "No roles in this cluster."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
