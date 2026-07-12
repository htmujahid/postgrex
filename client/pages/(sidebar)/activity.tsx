import { RotateCwIcon } from "lucide-react"
import { useQueryClient } from "@tanstack/react-query"

import { PageHeader } from "@/components/layouts/page-header"
import { ActivityStats } from "@/components/activity/activity-stats"
import { ActivityTable } from "@/components/activity/activity-table"
import { Button } from "@/components/ui/button"

export default function ActivityPage() {
  const queryClient = useQueryClient()

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Activity"
        description="Live backends from pg_stat_activity, refreshed every 5 seconds."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              queryClient.invalidateQueries({ queryKey: ["activity"] })
            }
          >
            <RotateCwIcon />
            Refresh
          </Button>
        }
      />
      <ActivityStats />
      <ActivityTable />
    </div>
  )
}
