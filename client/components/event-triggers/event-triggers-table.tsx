import { useQuery } from "@tanstack/react-query"
import { SearchIcon } from "lucide-react"

import { useSearchParamState } from "@/hooks/use-search-param-state"

import { eventTriggersQuery } from "@/data/event-triggers"
import { CreateEventTriggerDrawer } from "@/components/event-triggers/create-event-trigger-drawer"
import { EventTriggerRowActions } from "@/components/event-triggers/event-trigger-row-actions"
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

const columns = ["Name", "Event", "Function", "Tags", "Status", "Owner"]

export function EventTriggersTable() {
  const { data: triggers, isPending, error } = useQuery(eventTriggersQuery)
  const [search, setSearch] = useSearchParamState("q")

  const filtered = triggers?.filter((trigger) =>
    trigger.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load event triggers</AlertTitle>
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
            placeholder="Search event triggers…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <CreateEventTriggerDrawer />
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
              filtered.map((trigger) => (
                <TableRow key={trigger.name}>
                  <TableCell className="py-4 font-medium">
                    {trigger.name}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {trigger.event}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {trigger.function}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {trigger.tags?.join(", ") ?? "—"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {trigger.enabled}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {trigger.owner}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <EventTriggerRowActions trigger={trigger} />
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
                    ? `No event triggers match “${search}”.`
                    : "No event triggers in this database."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
