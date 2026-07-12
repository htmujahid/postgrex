import { BookOpenIcon } from "lucide-react"

import { ForeignTablesTable } from "@/components/foreign-tables/foreign-tables-table"
import { PageHeader } from "@/components/layouts/page-header"
import { Button } from "@/components/ui/button"

export default function ForeignTablesPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Foreign Tables"
        description="Tables backed by an external server."
        actions={
          <Button
            variant="outline"
            size="sm"
            render={
              <a
                href="https://www.postgresql.org/docs/current/sql-createforeigntable.html"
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
      <ForeignTablesTable />
    </div>
  )
}
