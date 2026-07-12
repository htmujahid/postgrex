import { BookOpenIcon } from "lucide-react"

import { TextSearchConfigurationsTable } from "@/components/text-search-configurations/text-search-configurations-table"
import { PageHeader } from "@/components/layouts/page-header"
import { Button } from "@/components/ui/button"

export default function TextSearchConfigurationsPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Text Search Configurations"
        description="How documents are parsed and mapped to dictionaries."
        actions={
          <Button
            variant="outline"
            size="sm"
            render={
              <a
                href="https://www.postgresql.org/docs/current/textsearch.html"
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
      <TextSearchConfigurationsTable />
    </div>
  )
}
