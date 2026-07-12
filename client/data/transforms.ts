import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  createTransformSql,
  dropTransformSql,
  type CreateTransformOptions,
} from "@/lib/sql/transform"

export type TransformInfo = {
  type: string
  language: string
  fromSql: string | null
  toSql: string | null
}

export type TransformOptions = {
  languages: { name: string }[]
}

export const transformsQuery = queryOptions({
  queryKey: ["transforms"],
  queryFn: () => api.get<TransformInfo[]>("/api/transforms"),
})

export const transformOptionsQuery = queryOptions({
  queryKey: ["transforms", "options"],
  queryFn: () => api.get<TransformOptions>("/api/transforms/options"),
})

export function createTransform(options: CreateTransformOptions) {
  return runQuery(createTransformSql(options))
}

export function dropTransform({
  type,
  language,
}: Pick<TransformInfo, "type" | "language">) {
  return runQuery(dropTransformSql(type, language))
}
