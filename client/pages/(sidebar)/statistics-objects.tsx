import { BookOpenIcon } from "lucide-react"

import { StatisticsObjectsTable } from "@/components/statistics-objects/statistics-objects-table"
import { PageHeader } from "@/components/layouts/page-header"
import { Button } from "@/components/ui/button"

export default function StatisticsObjectsPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Statistics Objects"
        description="Extended statistics created with CREATE STATISTICS."
        actions={
          <Button
            variant="outline"
            size="sm"
            render={
              <a
                href="https://www.postgresql.org/docs/current/sql-createstatistics.html"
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
      <StatisticsObjectsTable />
    </div>
  )
}
