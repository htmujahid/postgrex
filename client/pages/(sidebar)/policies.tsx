import { BookOpenIcon } from "lucide-react"

import { PoliciesTable } from "@/components/policies/policies-table"
import { PageHeader } from "@/components/layouts/page-header"
import { Button } from "@/components/ui/button"

export default function PoliciesPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Policies"
        description="Row-level security policies."
        actions={
          <Button
            variant="outline"
            size="sm"
            render={
              <a
                href="https://www.postgresql.org/docs/current/ddl-rowsecurity.html"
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
      <PoliciesTable />
    </div>
  )
}
