import { PageHeader } from "@/components/layouts/page-header"
import { DatabaseStatistics } from "@/components/statistics/database-statistics"
import { TableStatisticsTable } from "@/components/statistics/table-statistics-table"

export default function StatisticsPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Statistics"
        description="Cumulative counters from the cluster's statistics collector."
      />
      <DatabaseStatistics />
      <TableStatisticsTable />
    </div>
  )
}
