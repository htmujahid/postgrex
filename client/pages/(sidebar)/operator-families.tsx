import { BookOpenIcon } from "lucide-react"

import { OperatorFamiliesTable } from "@/components/operator-families/operator-families-table"
import { PageHeader } from "@/components/layouts/page-header"
import { Button } from "@/components/ui/button"

export default function OperatorFamiliesPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Operator Families"
        description="Groups of compatible operator classes for an index access method."
        actions={
          <Button
            variant="outline"
            size="sm"
            render={
              <a
                href="https://www.postgresql.org/docs/current/sql-createopfamily.html"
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
      <OperatorFamiliesTable />
    </div>
  )
}
