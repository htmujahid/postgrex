import { useQuery } from "@tanstack/react-query"

import { settingsQuery } from "@/data/configuration"
import { StatTile } from "@/components/stat-tile"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"

export function ConfigurationStats() {
  const { data: settings, isPending, error } = useQuery(settingsQuery)

  if (isPending) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-28 rounded-xl" />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load configuration</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  const nonDefault = settings.filter((setting) => setting.source !== "default")
  const pendingRestart = settings.filter((setting) => setting.pendingRestart)
  const categories = new Set(settings.map((setting) => setting.category))

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatTile
        label="Settings"
        value={String(settings.length)}
        detail={`across ${categories.size} categories`}
      />
      <StatTile
        label="Overridden"
        value={String(nonDefault.length)}
        detail="changed from built-in default"
      />
      <StatTile
        label="Pending restart"
        value={String(pendingRestart.length)}
        deltaIsGood={pendingRestart.length === 0}
        detail="changed but not yet applied"
      />
      <StatTile
        label="Max connections"
        value={settings.find((setting) => setting.name === "max_connections")?.setting ?? "—"}
        detail="server-wide connection cap"
      />
    </div>
  )
}
