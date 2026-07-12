import type { EventTriggerInfo } from "@/data/event-triggers"
import type {
  AlterEventTriggerChanges,
  CreateEventTriggerOptions,
} from "@/lib/sql/event-trigger"
import type { CreateEventTriggerFormValues } from "@/components/event-triggers/create-event-trigger-form"
import type { AlterEventTriggerFormValues } from "@/components/event-triggers/alter-event-trigger-form"

export function toCreateEventTriggerOptions(
  values: CreateEventTriggerFormValues,
): CreateEventTriggerOptions {
  const tags = values.tags
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
  return {
    name: values.name,
    event: values.event,
    function: values.function,
    tags: tags.length ? tags : undefined,
  }
}

export function toAlterEventTriggerChanges(
  trigger: EventTriggerInfo,
  values: AlterEventTriggerFormValues,
): AlterEventTriggerChanges {
  return {
    name: trigger.name,
    rename: values.name !== trigger.name ? values.name : undefined,
    owner: values.owner !== trigger.owner ? values.owner : undefined,
    enabled: values.enabled !== trigger.enabled ? values.enabled : undefined,
  }
}
