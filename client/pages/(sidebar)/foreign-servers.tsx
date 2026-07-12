import { BookOpenIcon } from "lucide-react"

import { ForeignServersTable } from "@/components/foreign-servers/foreign-servers-table"
import { PageHeader } from "@/components/layouts/page-header"
import { Button } from "@/components/ui/button"

export default function ForeignServersPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Foreign Servers"
        description="External servers and their user mappings."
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
      <ForeignServersTable />
    </div>
  )
}
