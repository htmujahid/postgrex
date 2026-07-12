import { BookOpenIcon } from "lucide-react"

import { CastsTable } from "@/components/casts/casts-table"
import { PageHeader } from "@/components/layouts/page-header"
import { Button } from "@/components/ui/button"

export default function CastsPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Casts"
        description="Conversions between data types."
        actions={
          <Button
            variant="outline"
            size="sm"
            render={
              <a
                href="https://www.postgresql.org/docs/current/sql-createcast.html"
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
      <CastsTable />
    </div>
  )
}
