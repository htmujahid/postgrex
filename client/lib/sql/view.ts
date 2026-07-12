import { quoteIdent } from "@/lib/sql/utils"

export type CreateViewOptions = {
  schema: string
  name: string
  definition: string
  orReplace?: boolean
  securityInvoker?: boolean
}

export function createViewSql(options: CreateViewOptions): string {
  const definition = options.definition.trim()
  if (!definition) {
    throw new Error("A view needs a definition")
  }
  const create = options.orReplace ? "CREATE OR REPLACE VIEW" : "CREATE VIEW"
  const target = `${quoteIdent(options.schema)}.${quoteIdent(options.name)}`
  if (options.securityInvoker) {
    return `${create} ${target}\nWITH (security_invoker = true)\nAS\n${definition}`
  }
  return `${create} ${target} AS\n${definition}`
}

export type AlterViewChanges = {
  schema: string
  name: string
  rename?: string
  owner?: string
  setSchema?: string
  securityInvoker?: boolean
}

export function alterViewSql(changes: AlterViewChanges): string[] {
  const target = `ALTER VIEW ${quoteIdent(changes.schema)}.${quoteIdent(changes.name)}`
  const statements: string[] = []

  if (changes.securityInvoker !== undefined) {
    statements.push(
      `${target} SET (security_invoker = ${changes.securityInvoker})`,
    )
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
      `ALTER VIEW ${renamed} SET SCHEMA ${quoteIdent(changes.setSchema)}`,
    )
  }

  return statements
}

export function dropViewSql(schema: string, name: string): string {
  return `DROP VIEW ${quoteIdent(schema)}.${quoteIdent(name)}`
}
