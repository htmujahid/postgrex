import type { TriggerInfo } from "@/data/triggers"
import type {
  AlterTriggerChanges,
  CreateTriggerOptions,
} from "@/lib/sql/trigger"
import type { CreateTriggerFormValues } from "@/components/triggers/create-trigger-form"
import type { AlterTriggerFormValues } from "@/components/triggers/alter-trigger-form"

export function toCreateTriggerOptions(
  values: CreateTriggerFormValues,
): CreateTriggerOptions {
  return {
    name: values.name,
    table: values.table,
    timing: values.timing,
    events: values.events,
    level: values.level,
    when: values.when || undefined,
    function: values.function,
  }
}

export function toAlterTriggerChanges(
  trigger: TriggerInfo,
  values: AlterTriggerFormValues,
): AlterTriggerChanges {
  return {
    table: `${trigger.schema}.${trigger.table}`,
    name: trigger.name,
    rename: values.name !== trigger.name ? values.name : undefined,
    enabled: values.enabled !== trigger.enabled ? values.enabled : undefined,
  }
}
