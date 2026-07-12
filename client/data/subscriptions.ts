import { queryOptions } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { api } from "@/lib/api"
import {
  alterSubscriptionSql,
  createSubscriptionSql,
  dropSubscriptionSql,
  type AlterSubscriptionChanges,
  type CreateSubscriptionOptions,
} from "@/lib/sql/subscription"

export type SubscriptionInfo = {
  name: string
  owner: string
  enabled: boolean
  connection: string
  publications: string[]
  slotName: string | null
}

export type SubscriptionOptions = {
  roles: { name: string }[]
}

export const subscriptionsQuery = queryOptions({
  queryKey: ["subscriptions"],
  queryFn: () => api.get<SubscriptionInfo[]>("/api/subscriptions"),
})

export const subscriptionOptionsQuery = queryOptions({
  queryKey: ["subscriptions", "options"],
  queryFn: () => api.get<SubscriptionOptions>("/api/subscriptions/options"),
})

export function createSubscription(options: CreateSubscriptionOptions) {
  return runQuery(createSubscriptionSql(options))
}

export async function alterSubscription(changes: AlterSubscriptionChanges) {
  const statements = alterSubscriptionSql(changes)
  for (const statement of statements) {
    await runQuery(statement)
  }
  return statements
}

export function dropSubscription(name: string) {
  return runQuery(dropSubscriptionSql(name))
}
