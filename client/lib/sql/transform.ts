import { quoteIdent } from "@/lib/sql/utils"

export type CreateTransformOptions = {
  type: string
  language: string
  fromSql?: string
  toSql?: string
}

export function createTransformSql(options: CreateTransformOptions): string {
  const type = options.type.trim()
  if (!type) {
    throw new Error("Type must not be empty")
  }
  const fromSql = options.fromSql?.trim()
  const toSql = options.toSql?.trim()
  if (!fromSql && !toSql) {
    throw new Error("A transform needs a FROM SQL or TO SQL function")
  }

  const clauses: string[] = []
  if (fromSql) clauses.push(`FROM SQL WITH FUNCTION ${fromSql}`)
  if (toSql) clauses.push(`TO SQL WITH FUNCTION ${toSql}`)

  return (
    `CREATE TRANSFORM FOR ${type} LANGUAGE ${quoteIdent(options.language)} (\n` +
    `  ${clauses.join(",\n  ")}\n)`
  )
}

export function dropTransformSql(type: string, language: string): string {
  return `DROP TRANSFORM FOR ${type.trim()} LANGUAGE ${quoteIdent(language)}`
}
