import { quoteIdent, quoteQualified } from "@/lib/sql/utils"

export type CreateTextSearchDictionaryOptions = {
  schema: string
  name: string
  template: string
  options?: string
}

export function createTextSearchDictionarySql(
  options: CreateTextSearchDictionaryOptions,
): string {
  if (!options.template) {
    throw new Error("A template is required")
  }
  const items = [`TEMPLATE = ${quoteQualified(options.template)}`]
  const raw = options.options?.trim()
  if (raw) items.push(raw)
  const target = `${quoteIdent(options.schema)}.${quoteIdent(options.name)}`
  return `CREATE TEXT SEARCH DICTIONARY ${target} (\n  ${items.join(",\n  ")}\n)`
}

export type AlterTextSearchDictionaryChanges = {
  schema: string
  name: string
  rename?: string
  owner?: string
  setSchema?: string
}

export function alterTextSearchDictionarySql(
  changes: AlterTextSearchDictionaryChanges,
): string[] {
  const target = `ALTER TEXT SEARCH DICTIONARY ${quoteIdent(changes.schema)}.${quoteIdent(changes.name)}`
  const statements: string[] = []

  if (changes.owner) {
    statements.push(`${target} OWNER TO ${quoteIdent(changes.owner)}`)
  }
  if (changes.rename) {
    statements.push(`${target} RENAME TO ${quoteIdent(changes.rename)}`)
  }
  if (changes.setSchema) {
    statements.push(
      `ALTER TEXT SEARCH DICTIONARY ${quoteIdent(changes.schema)}.${quoteIdent(changes.rename ?? changes.name)} SET SCHEMA ${quoteIdent(changes.setSchema)}`,
    )
  }

  return statements
}

export function dropTextSearchDictionarySql(
  schema: string,
  name: string,
): string {
  return `DROP TEXT SEARCH DICTIONARY ${quoteIdent(schema)}.${quoteIdent(name)}`
}
