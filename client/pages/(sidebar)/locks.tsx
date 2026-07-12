import { PageHeader } from "@/components/layouts/page-header"
import { BlockingChainsCard } from "@/components/locks/blocking-chains-card"
import { LocksStats } from "@/components/locks/locks-stats"
import { LocksTable } from "@/components/locks/locks-table"

export default function LocksPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Locks"
        description="Locks held or awaited, from pg_locks joined to pg_stat_activity."
      />
      <LocksStats />
      <BlockingChainsCard />
      <LocksTable />
    </div>
  )
}
