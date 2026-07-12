import { quoteIdent } from "@/lib/sql/utils"

export type CreateTextSearchParserOptions = {
  schema: string
  name: string
  start: string
  gettoken: string
  end: string
  lextypes: string
  headline?: string
}

export function createTextSearchParserSql(
  options: CreateTextSearchParserOptions,
): string {
  const start = options.start.trim()
  const gettoken = options.gettoken.trim()
  const end = options.end.trim()
  const lextypes = options.lextypes.trim()
  if (!start || !gettoken || !end || !lextypes) {
    throw new Error("Start, gettoken, end and lextypes functions are required")
  }
  const items = [
    `START = ${start}`,
    `GETTOKEN = ${gettoken}`,
    `END = ${end}`,
    `LEXTYPES = ${lextypes}`,
  ]
  const headline = options.headline?.trim()
  if (headline) items.push(`HEADLINE = ${headline}`)
  const target = `${quoteIdent(options.schema)}.${quoteIdent(options.name)}`
  return `CREATE TEXT SEARCH PARSER ${target} (\n  ${items.join(",\n  ")}\n)`
}

export type AlterTextSearchParserChanges = {
  schema: string
  name: string
  rename?: string
  setSchema?: string
}

export function alterTextSearchParserSql(
  changes: AlterTextSearchParserChanges,
): string[] {
  const target = `ALTER TEXT SEARCH PARSER ${quoteIdent(changes.schema)}.${quoteIdent(changes.name)}`
  const statements: string[] = []

  if (changes.rename) {
    statements.push(`${target} RENAME TO ${quoteIdent(changes.rename)}`)
  }
  if (changes.setSchema) {
    statements.push(
      `ALTER TEXT SEARCH PARSER ${quoteIdent(changes.schema)}.${quoteIdent(changes.rename ?? changes.name)} SET SCHEMA ${quoteIdent(changes.setSchema)}`,
    )
  }

  return statements
}

export function dropTextSearchParserSql(schema: string, name: string): string {
  return `DROP TEXT SEARCH PARSER ${quoteIdent(schema)}.${quoteIdent(name)}`
}
