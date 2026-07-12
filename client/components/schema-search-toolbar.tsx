import { SearchIcon } from "lucide-react"

import { useSchemaSearch } from "@/hooks/use-schema-search"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function SchemaSearchToolbar({
  searchPlaceholder,
  actions,
}: {
  searchPlaceholder: string
  actions?: React.ReactNode
}) {
  const { schema, setSchema, search, setSearch, schemas } = useSchemaSearch()

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
        <Select
          value={schema === "" ? null : schema}
          onValueChange={(next) => setSchema(next ?? "")}
        >
          <SelectTrigger className="w-full sm:w-44 sm:shrink-0" aria-label="Schema">
            <SelectValue placeholder="schema" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {(schemas ?? []).map((candidate) => (
                <SelectItem key={candidate.name} value={candidate.name}>
                  {candidate.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <div className="relative w-full min-w-40 sm:max-w-xs sm:flex-1">
          <SearchIcon className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-8"
            placeholder={searchPlaceholder}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>
      <div className="shrink-0">{actions}</div>
    </div>
  )
}
