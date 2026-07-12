import type { ForeignServerInfo } from "@/data/foreign-servers"
import type {
  AlterForeignServerChanges,
  CreateForeignServerOptions,
} from "@/lib/sql/foreign-server"
import {
  alterOptionsClause,
  parseCatalogOptions,
  parseOptionsInput,
} from "@/lib/sql/utils"
import type { CreateForeignServerFormValues } from "@/components/foreign-servers/create-foreign-server-form"
import type { AlterForeignServerFormValues } from "@/components/foreign-servers/alter-foreign-server-form"

export function toCreateForeignServerOptions(
  values: CreateForeignServerFormValues,
): CreateForeignServerOptions {
  const options = parseOptionsInput(values.options)
  return {
    name: values.name,
    wrapper: values.wrapper,
    type: values.type || undefined,
    version: values.version || undefined,
    options: options.length ? options : undefined,
  }
}

export function toAlterForeignServerChanges(
  server: ForeignServerInfo,
  values: AlterForeignServerFormValues,
): AlterForeignServerChanges {
  const optionsBody = alterOptionsClause(
    parseCatalogOptions(server.options),
    parseOptionsInput(values.options),
  )
  return {
    name: server.name,
    rename: values.name !== server.name ? values.name : undefined,
    owner: values.owner !== server.owner ? values.owner : undefined,
    version:
      values.version !== (server.version ?? "")
        ? values.version || undefined
        : undefined,
    options: optionsBody || undefined,
  }
}
