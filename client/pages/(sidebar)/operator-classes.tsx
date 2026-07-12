import { BookOpenIcon } from "lucide-react"

import { OperatorClassesTable } from "@/components/operator-classes/operator-classes-table"
import { PageHeader } from "@/components/layouts/page-header"
import { Button } from "@/components/ui/button"

export default function OperatorClassesPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Operator Classes"
        description="How data types can be used with index access methods."
        actions={
          <Button
            variant="outline"
            size="sm"
            render={
              <a
                href="https://www.postgresql.org/docs/current/sql-createopclass.html"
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
      <OperatorClassesTable />
    </div>
  )
}
