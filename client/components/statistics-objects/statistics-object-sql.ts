import type { StatisticsObjectInfo } from "@/data/statistics-objects"
import type {
  AlterStatisticsChanges,
  CreateStatisticsOptions,
} from "@/lib/sql/statistics-object"
import type { CreateStatisticsObjectFormValues } from "@/components/statistics-objects/create-statistics-object-form"
import type { AlterStatisticsObjectFormValues } from "@/components/statistics-objects/alter-statistics-object-form"

export function toCreateStatisticsObjectOptions(
  values: CreateStatisticsObjectFormValues,
): CreateStatisticsOptions {
  return {
    schema: values.schema || undefined,
    name: values.name,
    kinds: values.kinds.length ? values.kinds : undefined,
    columns: values.columns,
    table: values.table,
  }
}

export function toAlterStatisticsObjectChanges(
  statisticsObject: StatisticsObjectInfo,
  values: AlterStatisticsObjectFormValues,
): AlterStatisticsChanges {
  return {
    schema: statisticsObject.schema,
    name: statisticsObject.name,
    rename:
      values.name !== statisticsObject.name ? values.name : undefined,
    owner:
      values.owner !== statisticsObject.owner ? values.owner : undefined,
    setSchema:
      values.schema !== statisticsObject.schema ? values.schema : undefined,
  }
}
