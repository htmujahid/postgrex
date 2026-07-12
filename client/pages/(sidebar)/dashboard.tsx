import { PageHeader } from "@/components/layouts/page-header"
import { CurrentConnectionCard } from "@/components/dashboard/current-connection-card"
import { DatabaseStats } from "@/components/dashboard/database-stats"

export default function DashboardPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Overview"
        description="Health and activity of the connected database."
      />
      <DatabaseStats />
      <CurrentConnectionCard />
    </div>
  )
}
