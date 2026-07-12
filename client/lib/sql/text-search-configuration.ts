import { quoteIdent, quoteQualified } from "@/lib/sql/utils"

export type CreateTextSearchConfigurationOptions = {
  schema: string
  name: string
  copyFrom?: string
  parser?: string
}

export function createTextSearchConfigurationSql(
  options: CreateTextSearchConfigurationOptions,
): string {
  const source = options.copyFrom
    ? `COPY = ${quoteQualified(options.copyFrom)}`
    : options.parser
      ? `PARSER = ${quoteQualified(options.parser)}`
      : undefined
  if (!source) {
    throw new Error("A configuration to copy or a parser is required")
  }
  const target = `${quoteIdent(options.schema)}.${quoteIdent(options.name)}`
  return `CREATE TEXT SEARCH CONFIGURATION ${target}\n(${source})`
}

export type AlterTextSearchConfigurationChanges = {
  schema: string
  name: string
  rename?: string
  owner?: string
  setSchema?: string
}

export function alterTextSearchConfigurationSql(
  changes: AlterTextSearchConfigurationChanges,
): string[] {
  const target = `ALTER TEXT SEARCH CONFIGURATION ${quoteIdent(changes.schema)}.${quoteIdent(changes.name)}`
  const statements: string[] = []

  if (changes.owner) {
    statements.push(`${target} OWNER TO ${quoteIdent(changes.owner)}`)
  }
  if (changes.rename) {
    statements.push(`${target} RENAME TO ${quoteIdent(changes.rename)}`)
  }
  if (changes.setSchema) {
    statements.push(
      `ALTER TEXT SEARCH CONFIGURATION ${quoteIdent(changes.schema)}.${quoteIdent(changes.rename ?? changes.name)} SET SCHEMA ${quoteIdent(changes.setSchema)}`,
    )
  }

  return statements
}

export function dropTextSearchConfigurationSql(
  schema: string,
  name: string,
): string {
  return `DROP TEXT SEARCH CONFIGURATION ${quoteIdent(schema)}.${quoteIdent(name)}`
}
