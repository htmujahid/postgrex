import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterIndexSql,
  createIndexSql,
  dropIndexSql,
  type AlterIndexChanges,
  type CreateIndexOptions,
} from "@/lib/sql/index"

export type IndexInfo = {
  schema: string
  name: string
  table: string
  method: string
  unique: boolean
  primary: boolean
  size: string
  definition: string
}

export type IndexOptions = {
  tables: { name: string }[]
  methods: { name: string }[]
}

export function indexesQuery(schema: string) {
  return queryOptions({
    queryKey: ["indexes", schema],
    queryFn: () =>
      api.get<IndexInfo[]>(`/api/indexes?schema=${encodeURIComponent(schema)}`),
  })
}

export const indexOptionsQuery = queryOptions({
  queryKey: ["indexes", "options"],
  queryFn: () => api.get<IndexOptions>("/api/indexes/options"),
})

export function createIndex(options: CreateIndexOptions) {
  return runQuery(createIndexSql(options))
}

export async function alterIndex(changes: AlterIndexChanges) {
  const statements = alterIndexSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropIndex(schema: string, name: string) {
  return runQuery(dropIndexSql(schema, name))
}
