import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterConversionSql,
  createConversionSql,
  dropConversionSql,
  type AlterConversionChanges,
  type CreateConversionOptions,
} from "@/lib/sql/conversion"

export type ConversionInfo = {
  schema: string
  name: string
  owner: string
  forEncoding: string
  toEncoding: string
  function: string
  isDefault: boolean
}

export type ConversionOptions = {
  schemas: { name: string }[]
  roles: { name: string }[]
  encodings: { name: string }[]
}

export function conversionsQuery(schema: string) {
  return queryOptions({
    queryKey: ["conversions", schema],
    queryFn: () =>
      api.get<ConversionInfo[]>(
        `/api/conversions?schema=${encodeURIComponent(schema)}`,
      ),
  })
}

export const conversionOptionsQuery = queryOptions({
  queryKey: ["conversions", "options"],
  queryFn: () => api.get<ConversionOptions>("/api/conversions/options"),
})

export function createConversion(options: CreateConversionOptions) {
  return runQuery(createConversionSql(options))
}

export async function alterConversion(changes: AlterConversionChanges) {
  const statements = alterConversionSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropConversion(schema: string, name: string) {
  return runQuery(dropConversionSql(schema, name))
}
