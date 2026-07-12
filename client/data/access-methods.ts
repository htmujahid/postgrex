import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  createAccessMethodSql,
  dropAccessMethodSql,
  type CreateAccessMethodOptions,
} from "@/lib/sql/access-method"

export type AccessMethodInfo = {
  name: string
  type: "table" | "index"
  handler: string
  isSystem: boolean
}

export type AccessMethodOptions = {
  handlers: { name: string }[]
}

export const accessMethodsQuery = queryOptions({
  queryKey: ["access-methods"],
  queryFn: () => api.get<AccessMethodInfo[]>("/api/access-methods"),
})

export const accessMethodOptionsQuery = queryOptions({
  queryKey: ["access-methods", "options"],
  queryFn: () => api.get<AccessMethodOptions>("/api/access-methods/options"),
})

export function createAccessMethod(options: CreateAccessMethodOptions) {
  return runQuery(createAccessMethodSql(options))
}

export function dropAccessMethod(name: string) {
  return runQuery(dropAccessMethodSql(name))
}
