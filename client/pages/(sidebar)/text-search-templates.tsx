import { BookOpenIcon } from "lucide-react"

import { TextSearchTemplatesTable } from "@/components/text-search-templates/text-search-templates-table"
import { PageHeader } from "@/components/layouts/page-header"
import { Button } from "@/components/ui/button"

export default function TextSearchTemplatesPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Text Search Templates"
        description="Skeleton functions that dictionaries are built on."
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
      <TextSearchTemplatesTable />
    </div>
  )
}
