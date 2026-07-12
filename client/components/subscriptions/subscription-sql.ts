import type { SubscriptionInfo } from "@/data/subscriptions"
import type {
  AlterSubscriptionChanges,
  CreateSubscriptionOptions,
} from "@/lib/sql/subscription"
import type { CreateSubscriptionFormValues } from "@/components/subscriptions/create-subscription-form"
import type { AlterSubscriptionFormValues } from "@/components/subscriptions/alter-subscription-form"

function splitPublications(input: string): string[] {
  return input
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean)
}

export function toCreateSubscriptionOptions(
  values: CreateSubscriptionFormValues,
): CreateSubscriptionOptions {
  return {
    name: values.name,
    connection: values.connection,
    publications: splitPublications(values.publications),
    connect: values.connect ? undefined : false,
    enabled: values.enabled ? undefined : false,
    createSlot: values.create_slot ? undefined : false,
    copyData: values.copy_data ? undefined : false,
    slotName: values.slot_name || undefined,
  }
}

const sameList = (a: string[], b: string[]) =>
  a.length === b.length && a.every((value, i) => value === b[i])

export function toAlterSubscriptionChanges(
  subscription: SubscriptionInfo,
  values: AlterSubscriptionFormValues,
): AlterSubscriptionChanges {
  const publications = splitPublications(values.publications)
  return {
    name: subscription.name,
    rename: values.name !== subscription.name ? values.name : undefined,
    owner: values.owner !== subscription.owner ? values.owner : undefined,
    connection:
      values.connection !== subscription.connection
        ? values.connection
        : undefined,
    publications:
      publications.length && !sameList(publications, subscription.publications)
        ? publications
        : undefined,
    enabled:
      values.enabled !== subscription.enabled ? values.enabled : undefined,
  }
}
