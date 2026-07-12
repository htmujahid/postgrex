import { useQuery } from "@tanstack/react-query"
import { ChevronDownIcon, DownloadIcon, PlayIcon } from "lucide-react"

import { connectionQuery } from "@/data/connection"
import type { StatementResult } from "@/data/query"
import { exportCsv, exportJson } from "@/lib/export"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Spinner } from "@/components/ui/spinner"

export function QueryToolbar({
  onRun,
  isRunning,
  exportable,
}: {
  onRun: () => void
  isRunning: boolean
  exportable?: StatementResult
}) {
  const { data: connection } = useQuery(connectionQuery)

  return (
    <div className="flex shrink-0 items-center justify-between gap-2 border-b px-4 py-2">
      <span className="text-xs text-muted-foreground">
        {connection
          ? `${connection.user}@${connection.host}:${connection.port}/${connection.database}`
          : "Not connected"}
      </span>
      <div className="flex items-center gap-2">
        {exportable && (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm" />}
            >
              <DownloadIcon />
              Export
              <ChevronDownIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() =>
                  exportCsv(
                    "query-results.csv",
                    exportable.columns,
                    exportable.rows,
                  )
                }
              >
                CSV
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() =>
                  exportJson(
                    "query-results.json",
                    exportable.columns,
                    exportable.rows,
                  )
                }
              >
                JSON
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        <Button size="sm" onClick={onRun} disabled={isRunning}>
          {isRunning ? <Spinner /> : <PlayIcon />}
          Run
        </Button>
      </div>
    </div>
  )
}
