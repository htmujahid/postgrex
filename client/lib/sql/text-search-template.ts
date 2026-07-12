import { quoteIdent } from "@/lib/sql/utils"

export type CreateTextSearchTemplateOptions = {
  schema: string
  name: string
  lexize: string
  init?: string
}

export function createTextSearchTemplateSql(
  options: CreateTextSearchTemplateOptions,
): string {
  const lexize = options.lexize.trim()
  if (!lexize) {
    throw new Error("A lexize function is required")
  }
  const items: string[] = []
  const init = options.init?.trim()
  if (init) items.push(`INIT = ${init}`)
  items.push(`LEXIZE = ${lexize}`)
  const target = `${quoteIdent(options.schema)}.${quoteIdent(options.name)}`
  return `CREATE TEXT SEARCH TEMPLATE ${target} (\n  ${items.join(",\n  ")}\n)`
}

export type AlterTextSearchTemplateChanges = {
  schema: string
  name: string
  rename?: string
  setSchema?: string
}

export function alterTextSearchTemplateSql(
  changes: AlterTextSearchTemplateChanges,
): string[] {
  const target = `ALTER TEXT SEARCH TEMPLATE ${quoteIdent(changes.schema)}.${quoteIdent(changes.name)}`
  const statements: string[] = []

  if (changes.rename) {
    statements.push(`${target} RENAME TO ${quoteIdent(changes.rename)}`)
  }
  if (changes.setSchema) {
    statements.push(
      `ALTER TEXT SEARCH TEMPLATE ${quoteIdent(changes.schema)}.${quoteIdent(changes.rename ?? changes.name)} SET SCHEMA ${quoteIdent(changes.setSchema)}`,
    )
  }

  return statements
}

export function dropTextSearchTemplateSql(schema: string, name: string): string {
  return `DROP TEXT SEARCH TEMPLATE ${quoteIdent(schema)}.${quoteIdent(name)}`
}
