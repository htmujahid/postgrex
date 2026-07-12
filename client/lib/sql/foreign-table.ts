import { optionsClause, quoteIdent } from "@/lib/sql/utils"

export type ForeignTableColumn = {
  name: string
  type: string
  notNull?: boolean
}

export type CreateForeignTableOptions = {
  schema: string
  name: string
  columns: ForeignTableColumn[]
  server: string
  options?: [string, string][]
}

export function createForeignTableSql(
  options: CreateForeignTableOptions,
): string {
  if (!options.columns.length) {
    throw new Error("A foreign table needs at least one column")
  }
  if (!options.server) {
    throw new Error("A foreign table needs a server")
  }
  const lines = options.columns.map((column) => {
    const type = column.type.trim()
    if (!column.name || !type) {
      throw new Error("Every column needs a name and a type")
    }
    return `${quoteIdent(column.name)} ${type}${column.notNull ? " NOT NULL" : ""}`
  })
  const target = `${quoteIdent(options.schema)}.${quoteIdent(options.name)}`
  const parts = [
    `CREATE FOREIGN TABLE ${target} (\n  ${lines.join(",\n  ")}\n)`,
    `SERVER ${quoteIdent(options.server)}`,
  ]
  if (options.options?.length) {
    parts.push(`OPTIONS (${optionsClause(options.options)})`)
  }
  return parts.join("\n")
}

export type AlterForeignTableChanges = {
  schema: string
  name: string
  rename?: string
  owner?: string
  setSchema?: string
  options?: string
}

export function alterForeignTableSql(
  changes: AlterForeignTableChanges,
): string[] {
  const target = `ALTER FOREIGN TABLE ${quoteIdent(changes.schema)}.${quoteIdent(changes.name)}`
  const statements: string[] = []

  if (changes.options) {
    statements.push(`${target} OPTIONS (${changes.options})`)
  }
  if (changes.owner) {
    statements.push(`${target} OWNER TO ${quoteIdent(changes.owner)}`)
  }
  if (changes.rename) {
    statements.push(`${target} RENAME TO ${quoteIdent(changes.rename)}`)
  }
  if (changes.setSchema) {
    const renamed = `${quoteIdent(changes.schema)}.${quoteIdent(changes.rename ?? changes.name)}`
    statements.push(
      `ALTER FOREIGN TABLE ${renamed} SET SCHEMA ${quoteIdent(changes.setSchema)}`,
    )
  }

  return statements
}

export function dropForeignTableSql(schema: string, name: string): string {
  return `DROP FOREIGN TABLE ${quoteIdent(schema)}.${quoteIdent(name)}`
}
