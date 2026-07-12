import { quoteIdent, quoteLiteral } from "@/lib/sql/utils"

export type CreateExtensionOptions = {
  name: string
  schema?: string
  version?: string
  cascade?: boolean
}

export function createExtensionSql(options: CreateExtensionOptions): string {
  const clauses: string[] = []
  if (options.schema) clauses.push(`SCHEMA ${quoteIdent(options.schema)}`)
  if (options.version) clauses.push(`VERSION ${quoteLiteral(options.version)}`)
  if (options.cascade) clauses.push("CASCADE")
  const create = `CREATE EXTENSION ${quoteIdent(options.name)}`
  return clauses.length ? `${create}\nWITH ${clauses.join("\n     ")}` : create
}

export type AlterExtensionChanges = {
  name: string
  update?: boolean
  updateTo?: string
  schema?: string
}

export function alterExtensionSql(changes: AlterExtensionChanges): string[] {
  const target = `ALTER EXTENSION ${quoteIdent(changes.name)}`
  const statements: string[] = []

  if (changes.schema) {
    statements.push(`${target} SET SCHEMA ${quoteIdent(changes.schema)}`)
  }
  if (changes.update || changes.updateTo) {
    statements.push(
      changes.updateTo
        ? `${target} UPDATE TO ${quoteLiteral(changes.updateTo)}`
        : `${target} UPDATE`,
    )
  }

  return statements
}

export function dropExtensionSql(name: string): string {
  return `DROP EXTENSION ${quoteIdent(name)}`
}
