import type { SequenceInfo } from "@/data/sequences"
import type {
  AlterSequenceChanges,
  CreateSequenceOptions,
} from "@/lib/sql/sequence"
import type { CreateSequenceFormValues } from "@/components/sequences/create-sequence-form"
import type { AlterSequenceFormValues } from "@/components/sequences/alter-sequence-form"

export function toCreateSequenceOptions(
  values: CreateSequenceFormValues,
): CreateSequenceOptions {
  return {
    schema: values.schema || undefined,
    name: values.name,
    as: values.as || undefined,
    increment: values.increment || undefined,
    minValue: values.min_value || undefined,
    maxValue: values.max_value || undefined,
    start: values.start || undefined,
    cache: values.cache || undefined,
    cycle: values.cycle || undefined,
  }
}

export function toAlterSequenceChanges(
  sequence: SequenceInfo,
  values: AlterSequenceFormValues,
): AlterSequenceChanges {
  const value = (next: string, current: string) =>
    next && next !== current ? next : undefined
  return {
    schema: sequence.schema,
    name: sequence.name,
    rename: values.name !== sequence.name ? values.name : undefined,
    owner: values.owner !== sequence.owner ? values.owner : undefined,
    setSchema: values.schema !== sequence.schema ? values.schema : undefined,
    increment: value(values.increment, sequence.incrementBy),
    minValue: value(values.min_value, sequence.minValue),
    maxValue: value(values.max_value, sequence.maxValue),
    cache: value(values.cache, sequence.cacheSize),
    cycle: values.cycle !== sequence.cycle ? values.cycle : undefined,
    restart: values.restart || undefined,
  }
}
