import { BookOpenIcon } from "lucide-react"

import { AccessMethodsTable } from "@/components/access-methods/access-methods-table"
import { PageHeader } from "@/components/layouts/page-header"
import { Button } from "@/components/ui/button"

export default function AccessMethodsPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Access Methods"
        description="Table and index access methods available in this database."
        actions={
          <Button
            variant="outline"
            size="sm"
            render={
              <a
                href="https://www.postgresql.org/docs/current/sql-create-access-method.html"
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
      <AccessMethodsTable />
    </div>
  )
}
