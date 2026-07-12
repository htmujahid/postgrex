import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { SearchIcon } from "lucide-react"

import { settingsQuery } from "@/data/configuration"
import { useSearchParamState } from "@/hooks/use-search-param-state"
import { StatusDot } from "@/components/status-dot"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const columns = ["Setting", "Value", "Category", "Context", "Source", "Restart"]

export function ConfigurationTable() {
  const { data: settings, isPending, error } = useQuery(settingsQuery)
  const [search, setSearch] = useSearchParamState("q")
  const [category, setCategory] = useState("all")

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load configuration</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  const categories = [...new Set(settings?.map((setting) => setting.category))].sort()

  const needle = search.trim().toLowerCase()
  const filtered = settings?.filter((setting) => {
    if (category !== "all" && setting.category !== category) return false
    return (
      !needle ||
      setting.name.toLowerCase().includes(needle) ||
      setting.description?.toLowerCase().includes(needle)
    )
  })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Select value={category} onValueChange={(value) => setCategory(value ?? "all")}>
          <SelectTrigger className="w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((value) => (
              <SelectItem key={value} value={value}>
                {value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="relative w-full max-w-xs">
          <SearchIcon className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-8"
            placeholder="Search by name or description…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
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
            </TableRow>
          </TableHeader>
          <TableBody>
            {isPending ? (
              Array.from({ length: 8 }, (_, row) => (
                <TableRow key={row}>
                  {columns.map((column) => (
                    <TableCell key={column} className="py-3">
                      <Skeleton className="h-4 w-full max-w-24" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : filtered?.length ? (
              filtered.map((setting) => (
                <TableRow key={setting.name}>
                  <TableCell className="py-3 font-medium">
                    <div className="flex flex-col">
                      <span className="font-mono text-xs">{setting.name}</span>
                      {setting.description && (
                        <span className="text-xs font-normal text-muted-foreground">
                          {setting.description}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="py-3 font-mono text-xs text-muted-foreground">
                    {setting.setting}
                    {setting.unit ? ` ${setting.unit}` : ""}
                  </TableCell>
                  <TableCell className="py-3 text-muted-foreground">
                    {setting.category}
                  </TableCell>
                  <TableCell className="py-3 text-muted-foreground">
                    {setting.context}
                  </TableCell>
                  <TableCell className="py-3 text-muted-foreground">
                    {setting.source}
                  </TableCell>
                  <TableCell className="py-3">
                    {setting.pendingRestart ? (
                      <Badge variant="outline">
                        <StatusDot status="warning" />
                        required
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="py-8 text-center text-muted-foreground"
                >
                  {search || category !== "all"
                    ? "No settings match the current filters."
                    : "No settings found."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
