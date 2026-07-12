import { quoteIdent, quoteLiteral, quoteQualified } from "@/lib/sql/utils"

export type PublicationOperations = {
  inserts: boolean
  updates: boolean
  deletes: boolean
  truncates: boolean
}

export function enabledOperations(ops: PublicationOperations): string[] {
  return [
    ops.inserts && "insert",
    ops.updates && "update",
    ops.deletes && "delete",
    ops.truncates && "truncate",
  ].filter((op) => typeof op === "string")
}

function membershipClause(tables: string[], schemas: string[]): string {
  const parts: string[] = []
  if (tables.length) {
    parts.push(`TABLE ${tables.map(quoteQualified).join(", ")}`)
  }
  if (schemas.length) {
    parts.push(`TABLES IN SCHEMA ${schemas.map(quoteIdent).join(", ")}`)
  }
  return parts.join(", ")
}

export type CreatePublicationOptions = {
  name: string
  allTables?: boolean
  tables?: string[]
  schemas?: string[]
  publish?: string
  viaPartitionRoot?: boolean
}

export function createPublicationSql(
  options: CreatePublicationOptions,
): string {
  const parts = [`CREATE PUBLICATION ${quoteIdent(options.name)}`]
  if (options.allTables) {
    parts.push("FOR ALL TABLES")
  } else {
    const membership = membershipClause(
      options.tables ?? [],
      options.schemas ?? [],
    )
    if (membership) parts.push(`FOR ${membership}`)
  }
  const withOptions: string[] = []
  if (options.publish !== undefined) {
    withOptions.push(`publish = ${quoteLiteral(options.publish)}`)
  }
  if (options.viaPartitionRoot) {
    withOptions.push("publish_via_partition_root = true")
  }
  if (withOptions.length) parts.push(`WITH (${withOptions.join(", ")})`)
  return parts.join("\n")
}

export type AlterPublicationChanges = {
  name: string
  rename?: string
  owner?: string
  publish?: string
  viaPartitionRoot?: boolean
  setTables?: string[]
  setSchemas?: string[]
}

export function alterPublicationSql(
  changes: AlterPublicationChanges,
): string[] {
  const target = `ALTER PUBLICATION ${quoteIdent(changes.name)}`
  const statements: string[] = []

  const set: string[] = []
  if (changes.publish !== undefined) {
    set.push(`publish = ${quoteLiteral(changes.publish)}`)
  }
  if (changes.viaPartitionRoot !== undefined) {
    set.push(`publish_via_partition_root = ${changes.viaPartitionRoot}`)
  }
  if (set.length) statements.push(`${target} SET (${set.join(", ")})`)

  if (changes.setTables || changes.setSchemas) {
    const membership = membershipClause(
      changes.setTables ?? [],
      changes.setSchemas ?? [],
    )
    if (membership) statements.push(`${target} SET ${membership}`)
  }
  if (changes.owner) {
    statements.push(`${target} OWNER TO ${quoteIdent(changes.owner)}`)
  }
  if (changes.rename) {
    statements.push(`${target} RENAME TO ${quoteIdent(changes.rename)}`)
  }

  return statements
}

export function dropPublicationSql(name: string): string {
  return `DROP PUBLICATION ${quoteIdent(name)}`
}
