import { BookOpenIcon } from "lucide-react"

import { MaterializedViewsTable } from "@/components/materialized-views/materialized-views-table"
import { PageHeader } from "@/components/layouts/page-header"
import { Button } from "@/components/ui/button"

export default function MaterializedViewsPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Materialized Views"
        description="Materialized views in the selected schema."
        actions={
          <Button
            variant="outline"
            size="sm"
            render={
              <a
                href="https://www.postgresql.org/docs/current/rules-materializedviews.html"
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
      <MaterializedViewsTable />
    </div>
  )
}
