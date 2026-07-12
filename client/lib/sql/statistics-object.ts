import { quoteIdent, quoteQualified } from "@/lib/sql/utils"

export const statisticsKinds = ["ndistinct", "dependencies", "mcv"] as const

export type StatisticsKind = (typeof statisticsKinds)[number]

export type CreateStatisticsOptions = {
  schema?: string
  name: string
  kinds?: string[]
  columns: string
  table: string
}

export function createStatisticsSql(options: CreateStatisticsOptions): string {
  const columns = options.columns.trim()
  if (!options.name || !options.table || !columns) {
    throw new Error("Name, table and columns must not be empty")
  }
  const target = options.schema
    ? `${quoteIdent(options.schema)}.${quoteIdent(options.name)}`
    : quoteIdent(options.name)
  const parts = [`CREATE STATISTICS ${target}`]
  if (options.kinds?.length) {
    parts.push(`(${options.kinds.join(", ")})`)
  }
  parts.push(`ON ${columns}`)
  parts.push(`FROM ${quoteQualified(options.table)}`)
  return parts.join("\n")
}

export type AlterStatisticsChanges = {
  schema: string
  name: string
  rename?: string
  owner?: string
  setSchema?: string
}

export function alterStatisticsSql(changes: AlterStatisticsChanges): string[] {
  const target = `ALTER STATISTICS ${quoteIdent(changes.schema)}.${quoteIdent(changes.name)}`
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
      `ALTER STATISTICS ${renamed} SET SCHEMA ${quoteIdent(changes.setSchema)}`,
    )
  }

  return statements
}

export function dropStatisticsSql(schema: string, name: string): string {
  return `DROP STATISTICS ${quoteIdent(schema)}.${quoteIdent(name)}`
}
