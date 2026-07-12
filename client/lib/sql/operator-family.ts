import { quoteIdent } from "@/lib/sql/utils"

export type CreateOperatorFamilyOptions = {
  schema: string
  name: string
  method: string
}

export function createOperatorFamilySql(
  options: CreateOperatorFamilyOptions,
): string {
  return `CREATE OPERATOR FAMILY ${quoteIdent(options.schema)}.${quoteIdent(options.name)} USING ${quoteIdent(options.method)}`
}

export type AlterOperatorFamilyChanges = {
  schema: string
  name: string
  method: string
  rename?: string
  owner?: string
  setSchema?: string
}

export function alterOperatorFamilySql(
  changes: AlterOperatorFamilyChanges,
): string[] {
  const identity = (name: string) =>
    `ALTER OPERATOR FAMILY ${quoteIdent(changes.schema)}.${quoteIdent(name)} USING ${quoteIdent(changes.method)}`
  const target = identity(changes.name)
  const statements: string[] = []

  if (changes.owner) {
    statements.push(`${target} OWNER TO ${quoteIdent(changes.owner)}`)
  }
  if (changes.rename) {
    statements.push(`${target} RENAME TO ${quoteIdent(changes.rename)}`)
  }
  if (changes.setSchema) {
    statements.push(
      `${identity(changes.rename ?? changes.name)} SET SCHEMA ${quoteIdent(changes.setSchema)}`,
    )
  }

  return statements
}

export function dropOperatorFamilySql(
  schema: string,
  name: string,
  method: string,
): string {
  return `DROP OPERATOR FAMILY ${quoteIdent(schema)}.${quoteIdent(name)} USING ${quoteIdent(method)}`
}
