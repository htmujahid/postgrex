import { quoteIdent, quoteLiteral, quoteQualified } from "@/lib/sql/utils"

export type CreateCollationOptions = {
  schema: string
  name: string
  fromCollation?: string
  locale?: string
  provider?: string
  deterministic?: boolean
}

export function createCollationSql(options: CreateCollationOptions): string {
  const target = `${quoteIdent(options.schema)}.${quoteIdent(options.name)}`
  if (options.fromCollation) {
    return `CREATE COLLATION ${target} FROM ${quoteQualified(options.fromCollation)}`
  }
  if (!options.locale) {
    throw new Error("A locale or a collation to copy is required")
  }
  const clauses = [`LOCALE = ${quoteLiteral(options.locale)}`]
  if (options.provider) {
    clauses.push(`PROVIDER = ${options.provider}`)
  }
  if (options.deterministic === false) {
    clauses.push("DETERMINISTIC = false")
  }
  return `CREATE COLLATION ${target} (${clauses.join(", ")})`
}

export type AlterCollationChanges = {
  schema: string
  name: string
  rename?: string
  owner?: string
  setSchema?: string
  refreshVersion?: boolean
}

export function alterCollationSql(changes: AlterCollationChanges): string[] {
  const target = `ALTER COLLATION ${quoteIdent(changes.schema)}.${quoteIdent(changes.name)}`
  const statements: string[] = []

  if (changes.refreshVersion) {
    statements.push(`${target} REFRESH VERSION`)
  }
  if (changes.owner) {
    statements.push(`${target} OWNER TO ${quoteIdent(changes.owner)}`)
  }
  if (changes.rename) {
    statements.push(`${target} RENAME TO ${quoteIdent(changes.rename)}`)
  }
  if (changes.setSchema) {
    statements.push(
      `ALTER COLLATION ${quoteIdent(changes.schema)}.${quoteIdent(changes.rename ?? changes.name)} SET SCHEMA ${quoteIdent(changes.setSchema)}`,
    )
  }

  return statements
}

export function dropCollationSql(schema: string, name: string): string {
  return `DROP COLLATION ${quoteIdent(schema)}.${quoteIdent(name)}`
}
