import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterAggregateSql,
  createAggregateSql,
  dropAggregateSql,
  type AlterAggregateChanges,
  type CreateAggregateOptions,
} from "@/lib/sql/aggregate"

export type AggregateInfo = {
  schema: string
  name: string
  arguments: string
  owner: string
  transitionFunction: string
  stateType: string
  finalFunction: string | null
  initialCondition: string | null
}

export type AggregateOptions = {
  schemas: { name: string }[]
  roles: { name: string }[]
}

export function aggregatesQuery(schema: string) {
  return queryOptions({
    queryKey: ["aggregates", schema],
    queryFn: () =>
      api.get<AggregateInfo[]>(
        `/api/aggregates?schema=${encodeURIComponent(schema)}`,
      ),
  })
}

export const aggregateOptionsQuery = queryOptions({
  queryKey: ["aggregates", "options"],
  queryFn: () => api.get<AggregateOptions>("/api/aggregates/options"),
})

export function createAggregate(options: CreateAggregateOptions) {
  return runQuery(createAggregateSql(options))
}

export async function alterAggregate(changes: AlterAggregateChanges) {
  const statements = alterAggregateSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropAggregate(aggregate: {
  schema: string
  name: string
  arguments: string
}) {
  return runQuery(
    dropAggregateSql(aggregate.schema, aggregate.name, aggregate.arguments),
  )
}
