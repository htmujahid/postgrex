import { PageHeader } from "@/components/layouts/page-header"
import { ConnectionsStats } from "@/components/connections/connections-stats"
import { ConnectionsTable } from "@/components/connections/connections-table"

export default function ConnectionsPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Connections"
        description="Connection utilization by database and user, refreshed every 5 seconds."
      />
      <ConnectionsStats />
      <ConnectionsTable />
    </div>
  )
}
