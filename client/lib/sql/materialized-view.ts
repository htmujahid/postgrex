import { quoteIdent } from "@/lib/sql/utils"

function target(schema: string | undefined, name: string): string {
  return schema ? `${quoteIdent(schema)}.${quoteIdent(name)}` : quoteIdent(name)
}

export type CreateMaterializedViewOptions = {
  schema?: string
  name: string
  definition: string
  withData?: boolean
}

export function createMaterializedViewSql(
  options: CreateMaterializedViewOptions,
): string {
  if (!options.definition.trim()) {
    throw new Error("Definition must not be empty")
  }
  const parts = [
    `CREATE MATERIALIZED VIEW ${target(options.schema, options.name)} AS`,
    options.definition.trim(),
  ]
  if (options.withData === false) {
    parts.push("WITH NO DATA")
  }
  return parts.join("\n")
}

export type AlterMaterializedViewChanges = {
  schema: string
  name: string
  rename?: string
  owner?: string
  setSchema?: string
}

export function alterMaterializedViewSql(
  changes: AlterMaterializedViewChanges,
): string[] {
  const original = `ALTER MATERIALIZED VIEW ${target(changes.schema, changes.name)}`
  const statements: string[] = []

  if (changes.owner) {
    statements.push(`${original} OWNER TO ${quoteIdent(changes.owner)}`)
  }
  if (changes.rename) {
    statements.push(`${original} RENAME TO ${quoteIdent(changes.rename)}`)
  }
  if (changes.setSchema) {
    const renamed = target(changes.schema, changes.rename ?? changes.name)
    statements.push(
      `ALTER MATERIALIZED VIEW ${renamed} SET SCHEMA ${quoteIdent(changes.setSchema)}`,
    )
  }

  return statements
}

export function refreshMaterializedViewSql(
  schema: string,
  name: string,
  concurrently = false,
): string {
  return `REFRESH MATERIALIZED VIEW ${concurrently ? "CONCURRENTLY " : ""}${target(schema, name)}`
}

export function dropMaterializedViewSql(schema: string, name: string): string {
  return `DROP MATERIALIZED VIEW ${target(schema, name)}`
}
