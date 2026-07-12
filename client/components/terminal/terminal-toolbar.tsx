import { useQuery } from "@tanstack/react-query"

import { connectionQuery } from "@/data/connection"
import { Button } from "@/components/ui/button"

export function TerminalToolbar({ onClear }: { onClear: () => void }) {
  const { data: connection } = useQuery(connectionQuery)

  return (
    <div className="flex shrink-0 items-center justify-between gap-2 border-b px-4 py-2">
      <span className="text-xs text-muted-foreground">
        {connection
          ? `psql · ${connection.user}@${connection.host}:${connection.port}/${connection.database}`
          : "Not connected"}
      </span>
      <Button variant="outline" size="sm" onClick={onClear}>
        Clear
      </Button>
    </div>
  )
}
