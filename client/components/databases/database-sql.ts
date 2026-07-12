import type { DatabaseInfo } from "@/data/databases"
import type {
  AlterDatabaseChanges,
  CreateDatabaseOptions,
} from "@/lib/sql/database"
import type { CreateDatabaseFormValues } from "@/components/databases/create-database-form"
import type { AlterDatabaseFormValues } from "@/components/databases/alter-database-form"

export function toCreateDatabaseOptions(
  values: CreateDatabaseFormValues,
): CreateDatabaseOptions {
  return {
    name: values.name,
    owner: values.owner || undefined,
    template: values.template || undefined,
    encoding: values.encoding || undefined,
    strategy: values.strategy || undefined,
    tablespace: values.tablespace || undefined,
    locale: values.locale || undefined,
    lcCollate: values.lc_collate || undefined,
    lcCtype: values.lc_ctype || undefined,
    localeProvider: values.locale_provider || undefined,
    builtinLocale: values.builtin_locale || undefined,
    icuLocale: values.icu_locale || undefined,
    icuRules: values.icu_rules || undefined,
    collationVersion: values.collation_version || undefined,
    connectionLimit:
      values.connection_limit === "" || Number(values.connection_limit) === -1
        ? undefined
        : Number(values.connection_limit),
    oid: values.oid === "" ? undefined : Number(values.oid),
    allowConnections: values.allow_connections ? undefined : false,
    isTemplate: values.is_template ? true : undefined,
  }
}

export function toAlterDatabaseChanges(
  database: DatabaseInfo,
  values: AlterDatabaseFormValues,
): AlterDatabaseChanges {
  const connectionLimit = Number(values.connection_limit)
  return {
    name: database.name,
    rename: values.name !== database.name ? values.name : undefined,
    owner: values.owner !== database.owner ? values.owner : undefined,
    tablespace:
      values.tablespace !== database.tablespace ? values.tablespace : undefined,
    allowConnections:
      values.allow_connections !== database.allowConnections
        ? values.allow_connections
        : undefined,
    connectionLimit:
      connectionLimit !== database.connectionLimit
        ? connectionLimit
        : undefined,
    isTemplate:
      values.is_template !== database.isTemplate
        ? values.is_template
        : undefined,
    refreshCollationVersion: values.refresh_collation_version || undefined,
  }
}
