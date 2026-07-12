import { BookOpenIcon } from "lucide-react"

import { UserMappingsTable } from "@/components/user-mappings/user-mappings-table"
import { PageHeader } from "@/components/layouts/page-header"
import { Button } from "@/components/ui/button"

export default function UserMappingsPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="User Mappings"
        description="Mappings of local roles to users on foreign servers."
        actions={
          <Button
            variant="outline"
            size="sm"
            render={
              <a
                href="https://www.postgresql.org/docs/current/sql-createusermapping.html"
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
      <UserMappingsTable />
    </div>
  )
}
