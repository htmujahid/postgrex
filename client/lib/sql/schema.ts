import { quoteIdent } from "@/lib/sql/utils"

export type CreateSchemaOptions = {
  name: string
  owner?: string
}

export function createSchemaSql(options: CreateSchemaOptions): string {
  const create = `CREATE SCHEMA ${quoteIdent(options.name)}`
  return options.owner
    ? `${create} AUTHORIZATION ${quoteIdent(options.owner)}`
    : create
}

export type AlterSchemaChanges = {
  name: string
  rename?: string
  owner?: string
}

export function alterSchemaSql(changes: AlterSchemaChanges): string[] {
  const target = `ALTER SCHEMA ${quoteIdent(changes.name)}`
  const statements: string[] = []

  if (changes.owner) {
    statements.push(`${target} OWNER TO ${quoteIdent(changes.owner)}`)
  }
  if (changes.rename) {
    statements.push(`${target} RENAME TO ${quoteIdent(changes.rename)}`)
  }

  return statements
}

export function dropSchemaSql(name: string): string {
  return `DROP SCHEMA ${quoteIdent(name)}`
}
