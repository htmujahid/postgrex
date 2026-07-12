import { quoteIdent, quoteLiteral, sqlNumber } from "@/lib/sql/utils"

export const tablespaceParameters = [
  "seq_page_cost",
  "random_page_cost",
  "effective_io_concurrency",
  "maintenance_io_concurrency",
] as const

export type TablespaceParameter = (typeof tablespaceParameters)[number]

export type CreateTablespaceOptions = {
  name: string
  location: string
  owner?: string
  parameters?: Partial<Record<TablespaceParameter, string>>
}

function parameterClauses(
  parameters: Partial<Record<TablespaceParameter, string>> | undefined,
): string[] {
  return Object.entries(parameters ?? {}).map(
    ([key, value]) => `${key} = ${sqlNumber(value)}`,
  )
}

export function createTablespaceSql(options: CreateTablespaceOptions): string {
  if (!options.location) {
    throw new Error("Location must not be empty")
  }
  const parts = [`CREATE TABLESPACE ${quoteIdent(options.name)}`]
  if (options.owner) {
    parts.push(`OWNER ${quoteIdent(options.owner)}`)
  }
  parts.push(`LOCATION ${quoteLiteral(options.location)}`)
  const parameters = parameterClauses(options.parameters)
  if (parameters.length) {
    parts.push(`WITH (${parameters.join(", ")})`)
  }
  return parts.join("\n")
}

export type AlterTablespaceChanges = {
  name: string
  rename?: string
  owner?: string
  set?: Partial<Record<TablespaceParameter, string>>
  reset?: TablespaceParameter[]
}

export function alterTablespaceSql(changes: AlterTablespaceChanges): string[] {
  const target = `ALTER TABLESPACE ${quoteIdent(changes.name)}`
  const statements: string[] = []

  if (changes.owner) {
    statements.push(`${target} OWNER TO ${quoteIdent(changes.owner)}`)
  }
  const set = parameterClauses(changes.set)
  if (set.length) {
    statements.push(`${target} SET (${set.join(", ")})`)
  }
  if (changes.reset?.length) {
    statements.push(`${target} RESET (${changes.reset.join(", ")})`)
  }
  if (changes.rename) {
    statements.push(`${target} RENAME TO ${quoteIdent(changes.rename)}`)
  }

  return statements
}

export function dropTablespaceSql(name: string): string {
  return `DROP TABLESPACE ${quoteIdent(name)}`
}
