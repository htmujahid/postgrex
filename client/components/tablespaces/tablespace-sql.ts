import type { TablespaceInfo } from "@/data/tablespaces"
import {
  tablespaceParameters,
  type AlterTablespaceChanges,
  type CreateTablespaceOptions,
  type TablespaceParameter,
} from "@/lib/sql/tablespace"
import type { CreateTablespaceFormValues } from "@/components/tablespaces/create-tablespace-form"
import type { AlterTablespaceFormValues } from "@/components/tablespaces/alter-tablespace-form"

export function toCreateTablespaceOptions(
  values: CreateTablespaceFormValues,
): CreateTablespaceOptions {
  const parameters: Partial<Record<TablespaceParameter, string>> = {}
  for (const parameter of tablespaceParameters) {
    if (values[parameter]) parameters[parameter] = values[parameter]
  }
  return {
    name: values.name,
    location: values.location,
    owner: values.owner || undefined,
    parameters: Object.keys(parameters).length ? parameters : undefined,
  }
}

export function tablespaceParameterValues(
  tablespace: TablespaceInfo,
): Partial<Record<TablespaceParameter, string>> {
  const entries = (tablespace.options ?? []).map((option) => {
    const separator = option.indexOf("=")
    return [option.slice(0, separator), option.slice(separator + 1)]
  })
  return Object.fromEntries(entries)
}

export function toAlterTablespaceChanges(
  tablespace: TablespaceInfo,
  values: AlterTablespaceFormValues,
): AlterTablespaceChanges {
  const current = tablespaceParameterValues(tablespace)
  const set: Partial<Record<TablespaceParameter, string>> = {}
  const reset: TablespaceParameter[] = []
  for (const parameter of tablespaceParameters) {
    const value = values[parameter]
    if (value === (current[parameter] ?? "")) continue
    if (value) {
      set[parameter] = value
    } else {
      reset.push(parameter)
    }
  }
  return {
    name: tablespace.name,
    rename: values.name !== tablespace.name ? values.name : undefined,
    owner: values.owner !== tablespace.owner ? values.owner : undefined,
    set: Object.keys(set).length ? set : undefined,
    reset: reset.length ? reset : undefined,
  }
}
