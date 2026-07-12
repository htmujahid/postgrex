import { BookOpenIcon } from "lucide-react"

import { ForeignDataWrappersTable } from "@/components/foreign-data-wrappers/foreign-data-wrappers-table"
import { PageHeader } from "@/components/layouts/page-header"
import { Button } from "@/components/ui/button"

export default function ForeignDataWrappersPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Foreign Data Wrappers"
        description="Wrappers for accessing external data sources."
        actions={
          <Button
            variant="outline"
            size="sm"
            render={
              <a
                href="https://www.postgresql.org/docs/current/ddl-foreign-data.html"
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
      <ForeignDataWrappersTable />
    </div>
  )
}
