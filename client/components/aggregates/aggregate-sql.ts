import type { AggregateInfo } from "@/data/aggregates"
import type {
  AlterAggregateChanges,
  CreateAggregateOptions,
} from "@/lib/sql/aggregate"
import type { CreateAggregateFormValues } from "@/components/aggregates/create-aggregate-form"
import type { AlterAggregateFormValues } from "@/components/aggregates/alter-aggregate-form"

export function toCreateAggregateOptions(
  values: CreateAggregateFormValues,
): CreateAggregateOptions {
  return {
    schema: values.schema,
    name: values.name,
    inputTypes: values.input_types,
    sfunc: values.sfunc,
    stype: values.stype,
    finalfunc: values.finalfunc.trim() || undefined,
    initcond: values.initcond || undefined,
  }
}

export function toAlterAggregateChanges(
  aggregate: AggregateInfo,
  values: AlterAggregateFormValues,
): AlterAggregateChanges {
  return {
    schema: aggregate.schema,
    name: aggregate.name,
    args: aggregate.arguments,
    rename: values.name !== aggregate.name ? values.name : undefined,
    owner: values.owner !== aggregate.owner ? values.owner : undefined,
    setSchema:
      values.schema !== aggregate.schema ? values.schema : undefined,
  }
}
