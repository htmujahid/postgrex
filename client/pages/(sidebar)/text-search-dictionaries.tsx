import { BookOpenIcon } from "lucide-react"

import { TextSearchDictionariesTable } from "@/components/text-search-dictionaries/text-search-dictionaries-table"
import { PageHeader } from "@/components/layouts/page-header"
import { Button } from "@/components/ui/button"

export default function TextSearchDictionariesPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <PageHeader
        title="Text Search Dictionaries"
        description="How tokens are normalized into lexemes."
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
      <TextSearchDictionariesTable />
    </div>
  )
}
