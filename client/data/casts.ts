import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  createCastSql,
  dropCastSql,
  type CreateCastOptions,
} from "@/lib/sql/cast"

export type CastInfo = {
  source: string
  target: string
  function: string | null
  method: "function" | "binary" | "inout"
  context: "explicit" | "assignment" | "implicit"
}

export const castsQuery = queryOptions({
  queryKey: ["casts"],
  queryFn: () => api.get<CastInfo[]>("/api/casts"),
})

export function createCast(options: CreateCastOptions) {
  return runQuery(createCastSql(options))
}

export function dropCast({ source, target }: Pick<CastInfo, "source" | "target">) {
  return runQuery(dropCastSql(source, target))
}
