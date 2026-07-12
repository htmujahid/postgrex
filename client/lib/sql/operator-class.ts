import { quoteIdent, sqlInteger } from "@/lib/sql/utils"

export type CreateOperatorClassOptions = {
  schema: string
  name: string
  method: string
  inputType: string
  isDefault?: boolean
  storage?: string
  operators: { strategy: string; operator: string }[]
  functions: { support: string; function: string }[]
}

export function createOperatorClassSql(
  options: CreateOperatorClassOptions,
): string {
  if (!options.inputType.trim()) {
    throw new Error("Input type must not be empty")
  }
  if (!options.operators.length && !options.functions.length) {
    throw new Error("At least one operator or function member is required")
  }
  const items: string[] = []
  for (const row of options.operators) {
    items.push(
      `OPERATOR ${sqlInteger(Number(row.strategy))} ${row.operator.trim()}`,
    )
  }
  for (const row of options.functions) {
    items.push(
      `FUNCTION ${sqlInteger(Number(row.support))} ${row.function.trim()}`,
    )
  }
  if (options.storage) {
    items.push(`STORAGE ${options.storage.trim()}`)
  }
  const target = `${quoteIdent(options.schema)}.${quoteIdent(options.name)}`
  const kind = options.isDefault ? "DEFAULT FOR TYPE" : "FOR TYPE"
  return [
    `CREATE OPERATOR CLASS ${target}`,
    `${kind} ${options.inputType.trim()} USING ${quoteIdent(options.method)} AS`,
    `  ${items.join(",\n  ")}`,
  ].join("\n")
}

export type AlterOperatorClassChanges = {
  schema: string
  name: string
  method: string
  rename?: string
  owner?: string
  setSchema?: string
}

export function alterOperatorClassSql(
  changes: AlterOperatorClassChanges,
): string[] {
  const identity = (name: string) =>
    `ALTER OPERATOR CLASS ${quoteIdent(changes.schema)}.${quoteIdent(name)} USING ${quoteIdent(changes.method)}`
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

export function dropOperatorClassSql(
  schema: string,
  name: string,
  method: string,
): string {
  return `DROP OPERATOR CLASS ${quoteIdent(schema)}.${quoteIdent(name)} USING ${quoteIdent(method)}`
}
