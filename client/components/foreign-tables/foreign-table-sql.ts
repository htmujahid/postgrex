import type { ForeignTableInfo } from "@/data/foreign-tables"
import type {
  AlterForeignTableChanges,
  CreateForeignTableOptions,
} from "@/lib/sql/foreign-table"
import {
  alterOptionsClause,
  parseCatalogOptions,
  parseOptionsInput,
} from "@/lib/sql/utils"
import type { CreateForeignTableFormValues } from "@/components/foreign-tables/create-foreign-table-form"
import type { AlterForeignTableFormValues } from "@/components/foreign-tables/alter-foreign-table-form"

export function toCreateForeignTableOptions(
  values: CreateForeignTableFormValues,
): CreateForeignTableOptions {
  const options = parseOptionsInput(values.options)
  return {
    schema: values.schema,
    name: values.name,
    server: values.server,
    columns: values.columns.map((column) => ({
      name: column.name,
      type: column.type,
      notNull: column.not_null || undefined,
    })),
    options: options.length ? options : undefined,
  }
}

export function toAlterForeignTableChanges(
  foreignTable: ForeignTableInfo,
  values: AlterForeignTableFormValues,
): AlterForeignTableChanges {
  const optionsBody = alterOptionsClause(
    parseCatalogOptions(foreignTable.options),
    parseOptionsInput(values.options),
  )
  return {
    schema: foreignTable.schema,
    name: foreignTable.name,
    rename: values.name !== foreignTable.name ? values.name : undefined,
    owner: values.owner !== foreignTable.owner ? values.owner : undefined,
    setSchema:
      values.schema !== foreignTable.schema ? values.schema : undefined,
    options: optionsBody || undefined,
  }
}
