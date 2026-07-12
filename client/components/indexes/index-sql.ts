import type { IndexInfo } from "@/data/indexes"
import type { AlterIndexChanges, CreateIndexOptions } from "@/lib/sql/index"
import type { CreateIndexFormValues } from "@/components/indexes/create-index-form"
import type { AlterIndexFormValues } from "@/components/indexes/alter-index-form"

export function toCreateIndexOptions(
  values: CreateIndexFormValues,
): CreateIndexOptions {
  return {
    name: values.name || undefined,
    table: values.table,
    method: values.method || undefined,
    columns: values.columns,
    unique: values.unique || undefined,
  }
}

export function toAlterIndexChanges(
  index: IndexInfo,
  values: AlterIndexFormValues,
): AlterIndexChanges {
  return {
    schema: index.schema,
    name: index.name,
    rename: values.name !== index.name ? values.name : undefined,
  }
}
