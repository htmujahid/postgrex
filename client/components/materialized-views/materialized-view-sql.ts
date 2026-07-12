import type { MaterializedViewInfo } from "@/data/materialized-views"
import type {
  AlterMaterializedViewChanges,
  CreateMaterializedViewOptions,
} from "@/lib/sql/materialized-view"
import type { CreateMaterializedViewFormValues } from "@/components/materialized-views/create-materialized-view-form"
import type { AlterMaterializedViewFormValues } from "@/components/materialized-views/alter-materialized-view-form"

export function toCreateMaterializedViewOptions(
  values: CreateMaterializedViewFormValues,
): CreateMaterializedViewOptions {
  return {
    schema: values.schema || undefined,
    name: values.name,
    definition: values.definition,
    withData: values.with_data ? undefined : false,
  }
}

export function toAlterMaterializedViewChanges(
  view: MaterializedViewInfo,
  values: AlterMaterializedViewFormValues,
): AlterMaterializedViewChanges {
  return {
    schema: view.schema,
    name: view.name,
    rename: values.name !== view.name ? values.name : undefined,
    owner: values.owner !== view.owner ? values.owner : undefined,
    setSchema: values.schema !== view.schema ? values.schema : undefined,
  }
}
