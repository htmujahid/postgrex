import { queryOptions } from "@tanstack/react-query"

import { api } from "@/lib/api"

export type ColumnInfo = {
  position: number
  name: string
  dataType: string
  nullable: boolean
  default: string | null
  isIdentity: boolean
  isPrimaryKey: boolean
  isUnique: boolean
  isForeignKey: boolean
}

export function columnsQuery(schema: string, table: string) {
  return queryOptions({
    queryKey: ["columns", schema, table],
    queryFn: () =>
      api.get<ColumnInfo[]>(
        `/api/tables/columns?schema=${encodeURIComponent(schema)}&table=${encodeURIComponent(table)}`,
      ),
  })
}
