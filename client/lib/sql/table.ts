import { quoteIdent } from "@/lib/sql/utils"

export type TableColumn = {
  name: string
  type: string
  notNull?: boolean
  default?: string
  generated?: string
  primaryKey?: boolean
}

export type CreateTableOptions = {
  schema: string
  name: string
  columns: TableColumn[]
}

export function createTableSql(options: CreateTableOptions): string {
  if (!options.columns.length) {
    throw new Error("A table needs at least one column")
  }
  const lines = options.columns.map((column) => {
    const type = column.type.trim()
    if (!column.name || !type) {
      throw new Error("Every column needs a name and a type")
    }
    let line = `${quoteIdent(column.name)} ${type}`
    if (column.notNull) line += " NOT NULL"
    if (column.default?.trim() && column.generated?.trim()) {
      throw new Error(
        "A column cannot have both a default and a generated expression",
      )
    }
    if (column.default?.trim()) line += ` DEFAULT ${column.default.trim()}`
    if (column.generated?.trim()) {
      line += ` GENERATED ALWAYS AS (${column.generated.trim()}) STORED`
    }
    return line
  })
  const primaryKey = options.columns
    .filter((column) => column.primaryKey)
    .map((column) => quoteIdent(column.name))
  if (primaryKey.length) {
    lines.push(`PRIMARY KEY (${primaryKey.join(", ")})`)
  }
  const target = `${quoteIdent(options.schema)}.${quoteIdent(options.name)}`
  return `CREATE TABLE ${target} (\n  ${lines.join(",\n  ")}\n)`
}

export type AlterTableChanges = {
  schema: string
  name: string
  rename?: string
  owner?: string
  setSchema?: string
}

export function alterTableSql(changes: AlterTableChanges): string[] {
  const target = `ALTER TABLE ${quoteIdent(changes.schema)}.${quoteIdent(changes.name)}`
  const statements: string[] = []

  if (changes.owner) {
    statements.push(`${target} OWNER TO ${quoteIdent(changes.owner)}`)
  }
  if (changes.rename) {
    statements.push(`${target} RENAME TO ${quoteIdent(changes.rename)}`)
  }
  if (changes.setSchema) {
    const renamed = `${quoteIdent(changes.schema)}.${quoteIdent(changes.rename ?? changes.name)}`
    statements.push(
      `ALTER TABLE ${renamed} SET SCHEMA ${quoteIdent(changes.setSchema)}`,
    )
  }

  return statements
}

export function dropTableSql(schema: string, name: string): string {
  return `DROP TABLE ${quoteIdent(schema)}.${quoteIdent(name)}`
}
