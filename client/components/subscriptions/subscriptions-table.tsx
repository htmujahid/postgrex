import { useQuery } from "@tanstack/react-query"
import { SearchIcon } from "lucide-react"

import { useSearchParamState } from "@/hooks/use-search-param-state"

import { subscriptionsQuery } from "@/data/subscriptions"
import { CreateSubscriptionDrawer } from "@/components/subscriptions/create-subscription-drawer"
import { SubscriptionRowActions } from "@/components/subscriptions/subscription-row-actions"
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

const columns = ["Name", "Enabled", "Publications", "Slot", "Owner"]

export function SubscriptionsTable() {
  const { data: subscriptions, isPending, error } = useQuery(subscriptionsQuery)
  const [search, setSearch] = useSearchParamState("q")

  const filtered = subscriptions?.filter((subscription) =>
    subscription.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load subscriptions</AlertTitle>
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
            placeholder="Search subscriptions…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <CreateSubscriptionDrawer />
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
              filtered.map((subscription) => (
                <TableRow key={subscription.name}>
                  <TableCell className="py-4 font-medium">
                    {subscription.name}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {subscription.enabled ? "yes" : "no"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {subscription.publications.join(", ")}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {subscription.slotName ?? "—"}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {subscription.owner}
                  </TableCell>
                  <TableCell className="py-2 text-right">
                    <SubscriptionRowActions subscription={subscription} />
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
                    ? `No subscriptions match “${search}”.`
                    : "No subscriptions in this database."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
