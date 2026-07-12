import { quoteIdent } from "@/lib/sql/utils"

function qualified(schema: string, name: string): string {
  return `${quoteIdent(schema)}.${quoteIdent(name)}`
}

export type CreateDomainOptions = {
  schema: string
  name: string
  type: string
  default?: string
  notNull?: boolean
  check?: string
}

export function createDomainSql(options: CreateDomainOptions): string {
  if (!options.type.trim()) {
    throw new Error("Base type must not be empty")
  }
  const parts = [
    `CREATE DOMAIN ${qualified(options.schema, options.name)} AS ${options.type.trim()}`,
  ]
  if (options.default) parts.push(`DEFAULT ${options.default.trim()}`)
  if (options.notNull) parts.push("NOT NULL")
  if (options.check) parts.push(`CHECK (${options.check.trim()})`)
  return parts.join("\n")
}

export type AlterDomainChanges = {
  schema: string
  name: string
  rename?: string
  owner?: string
  setSchema?: string
  default?: string | null
  notNull?: boolean
}

export function alterDomainSql(changes: AlterDomainChanges): string[] {
  const target = `ALTER DOMAIN ${qualified(changes.schema, changes.name)}`
  const statements: string[] = []

  if (changes.default === null) {
    statements.push(`${target} DROP DEFAULT`)
  } else if (changes.default !== undefined) {
    statements.push(`${target} SET DEFAULT ${changes.default.trim()}`)
  }
  if (changes.notNull !== undefined) {
    statements.push(
      `${target} ${changes.notNull ? "SET NOT NULL" : "DROP NOT NULL"}`,
    )
  }
  if (changes.owner) {
    statements.push(`${target} OWNER TO ${quoteIdent(changes.owner)}`)
  }
  if (changes.rename) {
    statements.push(`${target} RENAME TO ${quoteIdent(changes.rename)}`)
  }
  if (changes.setSchema) {
    statements.push(
      `ALTER DOMAIN ${qualified(changes.schema, changes.rename ?? changes.name)} SET SCHEMA ${quoteIdent(changes.setSchema)}`,
    )
  }

  return statements
}

export function dropDomainSql(schema: string, name: string): string {
  return `DROP DOMAIN ${qualified(schema, name)}`
}
