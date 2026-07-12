import { useQuery } from "@tanstack/react-query"
import { SearchIcon } from "lucide-react"

import { useSearchParamState } from "@/hooks/use-search-param-state"

import { foreignServersQuery } from "@/data/foreign-servers"
import { CreateForeignServerDrawer } from "@/components/foreign-servers/create-foreign-server-drawer"
import { ForeignServerRowActions } from "@/components/foreign-servers/foreign-server-row-actions"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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

const columns = ["Name", "Wrapper", "Type", "Version", "Owner", "Options"]

export function ForeignServersTable() {
  const { data: servers, isPending, error } = useQuery(foreignServersQuery)
  const [search, setSearch] = useSearchParamState("q")

  const filtered = servers?.filter((server) =>
    server.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load foreign servers</AlertTitle>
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
            placeholder="Search servers…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <CreateForeignServerDrawer />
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
              filtered.map((server) => (
                <TableRow key={server.name}>
                  <TableCell className="py-4 font-medium">
                    {server.name}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {server.wrapper}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {server.type ?? "—"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {server.version ?? "—"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {server.owner}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {server.options?.join(", ") ?? "—"}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <ForeignServerRowActions server={server} />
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
                    ? `No foreign servers match “${search}”.`
                    : "No foreign servers in this database."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
