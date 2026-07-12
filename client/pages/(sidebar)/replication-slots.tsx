import { BookOpenIcon } from "lucide-react"

import { ReplicationSlotsTable } from "@/components/replication-slots/replication-slots-table"
import { PageHeader } from "@/components/layouts/page-header"
import { Button } from "@/components/ui/button"

export default function ReplicationSlotsPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Replication Slots"
        description="Physical and logical replication slots in this cluster."
        actions={
          <Button
            variant="outline"
            size="sm"
            render={
              <a
                href="https://www.postgresql.org/docs/current/warm-standby.html#STREAMING-REPLICATION-SLOTS"
                target="_blank"
                rel="noreferrer"
              />
            }
          >
            <BookOpenIcon />
            Docs
          </Button>
        }
      />
      <ReplicationSlotsTable />
    </div>
  )
}
