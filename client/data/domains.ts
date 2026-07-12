import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterDomainSql,
  createDomainSql,
  dropDomainSql,
  type AlterDomainChanges,
  type CreateDomainOptions,
} from "@/lib/sql/domain"

export type DomainInfo = {
  schema: string
  name: string
  baseType: string
  notNull: boolean
  default: string | null
  checks: string[] | null
  owner: string
  comment: string | null
}

export type DomainOptions = {
  schemas: { name: string }[]
  roles: { name: string }[]
}

export function domainsQuery(schema: string) {
  return queryOptions({
    queryKey: ["domains", schema],
    queryFn: () =>
      api.get<DomainInfo[]>(
        `/api/domains?schema=${encodeURIComponent(schema)}`,
      ),
  })
}

export const domainOptionsQuery = queryOptions({
  queryKey: ["domains", "options"],
  queryFn: () => api.get<DomainOptions>("/api/domains/options"),
})

export function createDomain(options: CreateDomainOptions) {
  return runQuery(createDomainSql(options))
}

export async function alterDomain(changes: AlterDomainChanges) {
  const statements = alterDomainSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropDomain(schema: string, name: string) {
  return runQuery(dropDomainSql(schema, name))
}
