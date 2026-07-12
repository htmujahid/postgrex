import { useQuery } from "@tanstack/react-query"

import { schemasQuery } from "@/data/schemas"
import { useSearchParamState } from "@/hooks/use-search-param-state"

export function useSchemaSearch() {
  const [schemaParam, setSchema] = useSearchParamState("schema")
  const [search, setSearch] = useSearchParamState("q")
  const { data: schemas } = useQuery(schemasQuery)
  const schema =
    schemaParam ||
    schemas?.find((candidate) => candidate.isCurrent)?.name ||
    schemas?.[0]?.name ||
    ""
  return { schema, setSchema, search, setSearch, schemas }
}
