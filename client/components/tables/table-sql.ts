import type { TableInfo } from "@/data/tables"
import type { AlterTableChanges, CreateTableOptions } from "@/lib/sql/table"
import type { CreateTableFormValues } from "@/components/tables/create-table-form"
import type { AlterTableFormValues } from "@/components/tables/alter-table-form"

export function toCreateTableOptions(
  values: CreateTableFormValues,
): CreateTableOptions {
  return {
    schema: values.schema,
    name: values.name,
    columns: values.columns.map((column) => ({
      name: column.name,
      type: column.type,
      notNull: column.not_null || undefined,
      default: column.default || undefined,
      generated: column.generated || undefined,
      primaryKey: column.primary_key || undefined,
    })),
  }
}

export function toAlterTableChanges(
  table: TableInfo,
  values: AlterTableFormValues,
): AlterTableChanges {
  return {
    schema: table.schema,
    name: table.name,
    rename: values.name !== table.name ? values.name : undefined,
    owner: values.owner !== table.owner ? values.owner : undefined,
    setSchema: values.schema !== table.schema ? values.schema : undefined,
  }
}
