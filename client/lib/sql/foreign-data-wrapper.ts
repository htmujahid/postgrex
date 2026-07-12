import { optionsClause, quoteIdent, quoteQualified } from "@/lib/sql/utils"

export type CreateForeignDataWrapperOptions = {
  name: string
  handler?: string
  validator?: string
  options?: [string, string][]
}

export function createForeignDataWrapperSql(
  options: CreateForeignDataWrapperOptions,
): string {
  const parts = [`CREATE FOREIGN DATA WRAPPER ${quoteIdent(options.name)}`]
  if (options.handler) {
    parts.push(`HANDLER ${quoteQualified(options.handler)}`)
  }
  if (options.validator) {
    parts.push(`VALIDATOR ${quoteQualified(options.validator)}`)
  }
  if (options.options?.length) {
    parts.push(`OPTIONS (${optionsClause(options.options)})`)
  }
  return parts.join("\n")
}

export type AlterForeignDataWrapperChanges = {
  name: string
  rename?: string
  owner?: string
  options?: string
}

export function alterForeignDataWrapperSql(
  changes: AlterForeignDataWrapperChanges,
): string[] {
  const target = `ALTER FOREIGN DATA WRAPPER ${quoteIdent(changes.name)}`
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

  return statements
}

export function dropForeignDataWrapperSql(name: string): string {
  return `DROP FOREIGN DATA WRAPPER ${quoteIdent(name)}`
}
