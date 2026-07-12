import { optionsClause, quoteIdent, quoteLiteral } from "@/lib/sql/utils"

export type CreateForeignServerOptions = {
  name: string
  wrapper: string
  type?: string
  version?: string
  options?: [string, string][]
}

export function createForeignServerSql(
  options: CreateForeignServerOptions,
): string {
  if (!options.wrapper) {
    throw new Error("Foreign data wrapper must not be empty")
  }
  const parts = [`CREATE SERVER ${quoteIdent(options.name)}`]
  if (options.type) {
    parts.push(`TYPE ${quoteLiteral(options.type)}`)
  }
  if (options.version) {
    parts.push(`VERSION ${quoteLiteral(options.version)}`)
  }
  parts.push(`FOREIGN DATA WRAPPER ${quoteIdent(options.wrapper)}`)
  if (options.options?.length) {
    parts.push(`OPTIONS (${optionsClause(options.options)})`)
  }
  return parts.join("\n")
}

export type AlterForeignServerChanges = {
  name: string
  rename?: string
  owner?: string
  version?: string
  options?: string
}

export function alterForeignServerSql(
  changes: AlterForeignServerChanges,
): string[] {
  const target = `ALTER SERVER ${quoteIdent(changes.name)}`
  const statements: string[] = []

  if (changes.version) {
    statements.push(`${target} VERSION ${quoteLiteral(changes.version)}`)
  }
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

export function dropForeignServerSql(name: string): string {
  return `DROP SERVER ${quoteIdent(name)}`
}
