import { PageHeader } from "@/components/layouts/page-header"
import { LogsStats } from "@/components/logs/logs-stats"
import { LogsTable } from "@/components/logs/logs-table"

export default function LogsPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Server Logs"
        description="Tail of the current PostgreSQL log file, refreshed every 10 seconds."
      />
      <LogsStats />
      <LogsTable />
    </div>
  )
}
