import { PageHeader } from "@/components/layouts/page-header"
import { BackupsStats } from "@/components/backups/backups-stats"
import { BackupsTable } from "@/components/backups/backups-table"
import { CreateBackupButton } from "@/components/backups/create-backup-button"

export default function BackupsPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Backups"
        description="pg_dump backups of the current database, stored on this machine."
        actions={<CreateBackupButton />}
      />
      <BackupsStats />
      <BackupsTable />
    </div>
  )
}
