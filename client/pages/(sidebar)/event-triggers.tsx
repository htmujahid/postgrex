import { BookOpenIcon } from "lucide-react"

import { EventTriggersTable } from "@/components/event-triggers/event-triggers-table"
import { PageHeader } from "@/components/layouts/page-header"
import { Button } from "@/components/ui/button"

export default function EventTriggersPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Event Triggers"
        description="Triggers that fire on DDL events in this database."
        actions={
          <Button
            variant="outline"
            size="sm"
            render={
              <a
                href="https://www.postgresql.org/docs/current/event-triggers.html"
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
      <EventTriggersTable />
    </div>
  )
}
