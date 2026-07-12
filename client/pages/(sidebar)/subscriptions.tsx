import { BookOpenIcon } from "lucide-react"

import { SubscriptionsTable } from "@/components/subscriptions/subscriptions-table"
import { PageHeader } from "@/components/layouts/page-header"
import { Button } from "@/components/ui/button"

export default function SubscriptionsPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Subscriptions"
        description="Logical replication subscriptions."
        actions={
          <Button
            variant="outline"
            size="sm"
            render={
              <a
                href="https://www.postgresql.org/docs/current/logical-replication-subscription.html"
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
      <SubscriptionsTable />
    </div>
  )
}
