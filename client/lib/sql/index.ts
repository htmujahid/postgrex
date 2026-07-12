import { quoteIdent, quoteQualified } from "@/lib/sql/utils"

export type CreateIndexOptions = {
  name?: string
  table: string
  method?: string
  columns: string
  unique?: boolean
}

export function createIndexSql(options: CreateIndexOptions): string {
  if (!options.table) {
    throw new Error("Table must not be empty")
  }
  if (!options.columns.trim()) {
    throw new Error("Columns must not be empty")
  }
  let sql = options.unique ? "CREATE UNIQUE INDEX" : "CREATE INDEX"
  if (options.name) sql += ` ${quoteIdent(options.name)}`
  sql += `\nON ${quoteQualified(options.table)}`
  if (options.method) sql += ` USING ${options.method}`
  sql += ` (${options.columns.trim()})`
  return sql
}

export type AlterIndexChanges = {
  schema: string
  name: string
  rename?: string
}

export function alterIndexSql(changes: AlterIndexChanges): string[] {
  if (!changes.rename) return []
  return [
    `ALTER INDEX ${quoteIdent(changes.schema)}.${quoteIdent(changes.name)} RENAME TO ${quoteIdent(changes.rename)}`,
  ]
}

export function dropIndexSql(schema: string, name: string): string {
  return `DROP INDEX ${quoteIdent(schema)}.${quoteIdent(name)}`
}
