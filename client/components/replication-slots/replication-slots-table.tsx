import { useQuery } from "@tanstack/react-query"
import { SearchIcon } from "lucide-react"

import { useSearchParamState } from "@/hooks/use-search-param-state"

import { replicationSlotsQuery } from "@/data/replication-slots"
import { CreateReplicationSlotDrawer } from "@/components/replication-slots/create-replication-slot-drawer"
import { ReplicationSlotRowActions } from "@/components/replication-slots/replication-slot-row-actions"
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

const columns = [
  "Name",
  "Type",
  "Plugin",
  "Database",
  "Active",
  "WAL status",
  "Retained WAL",
]

export function ReplicationSlotsTable() {
  const { data: slots, isPending, error } = useQuery(replicationSlotsQuery)
  const [search, setSearch] = useSearchParamState("q")

  const filtered = slots?.filter((slot) =>
    slot.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load replication slots</AlertTitle>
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
            placeholder="Search slots…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <CreateReplicationSlotDrawer />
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
              filtered.map((slot) => (
                <TableRow key={slot.name}>
                  <TableCell className="py-4 font-medium">
                    <div className="flex items-center gap-2">
                      {slot.name}
                      {slot.temporary && (
                        <Badge variant="secondary">temporary</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {slot.slotType}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {slot.plugin ?? "—"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {slot.database ?? "—"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {slot.active ? "yes" : "no"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {slot.walStatus ?? "—"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {slot.retainedWal ?? "—"}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <ReplicationSlotRowActions slot={slot} />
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
                    ? `No replication slots match “${search}”.`
                    : "No replication slots in this cluster."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
