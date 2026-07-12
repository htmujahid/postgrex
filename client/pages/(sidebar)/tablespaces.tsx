import { BookOpenIcon } from "lucide-react"

import { TablespacesTable } from "@/components/tablespaces/tablespaces-table"
import { PageHeader } from "@/components/layouts/page-header"
import { Button } from "@/components/ui/button"

export default function TablespacesPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Tablespaces"
        description="Storage locations available to this cluster."
        actions={
          <Button
            variant="outline"
            size="sm"
            render={
              <a
                href="https://www.postgresql.org/docs/current/manage-ag-tablespaces.html"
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
      <TablespacesTable />
    </div>
  )
}
