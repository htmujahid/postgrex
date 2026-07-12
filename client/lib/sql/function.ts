import { quoteIdent } from "@/lib/sql/utils"

export function dollarQuote(body: string): string {
  let tag = "$function$"
  for (let i = 1; body.includes(tag); i++) {
    tag = `$function${i}$`
  }
  return `${tag}\n${body}\n${tag}`
}

export type CreateFunctionOptions = {
  schema: string
  name: string
  arguments?: string
  returns: string
  language: string
  volatility?: "immutable" | "stable" | "volatile"
  security?: "definer"
  orReplace?: boolean
  body: string
}

export function createFunctionSql(options: CreateFunctionOptions): string {
  const returns = options.returns.trim()
  if (!returns) throw new Error("Return type must not be empty")
  if (!options.body.trim()) throw new Error("Body must not be empty")

  const create = options.orReplace
    ? "CREATE OR REPLACE FUNCTION"
    : "CREATE FUNCTION"
  const target = `${quoteIdent(options.schema)}.${quoteIdent(options.name)}`
  const parts = [
    `${create} ${target}(${(options.arguments ?? "").trim()})`,
    `RETURNS ${returns}`,
    `LANGUAGE ${quoteIdent(options.language)}`,
  ]
  if (options.volatility && options.volatility !== "volatile") {
    parts.push(options.volatility.toUpperCase())
  }
  if (options.security === "definer") {
    parts.push("SECURITY DEFINER")
  }
  parts.push(`AS ${dollarQuote(options.body)}`)
  return parts.join("\n")
}

export type AlterFunctionChanges = {
  schema: string
  name: string
  args: string
  security?: "definer" | "invoker"
  rename?: string
  owner?: string
  setSchema?: string
}

export function alterFunctionSql(changes: AlterFunctionChanges): string[] {
  const identity = (name: string) =>
    `${quoteIdent(changes.schema)}.${quoteIdent(name)}(${changes.args})`
  const statements: string[] = []

  if (changes.security) {
    statements.push(
      `ALTER FUNCTION ${identity(changes.name)} SECURITY ${changes.security.toUpperCase()}`,
    )
  }
  if (changes.owner) {
    statements.push(
      `ALTER FUNCTION ${identity(changes.name)} OWNER TO ${quoteIdent(changes.owner)}`,
    )
  }
  if (changes.rename) {
    statements.push(
      `ALTER FUNCTION ${identity(changes.name)} RENAME TO ${quoteIdent(changes.rename)}`,
    )
  }
  if (changes.setSchema) {
    statements.push(
      `ALTER FUNCTION ${identity(changes.rename ?? changes.name)} SET SCHEMA ${quoteIdent(changes.setSchema)}`,
    )
  }

  return statements
}

export function dropFunctionSql(
  schema: string,
  name: string,
  args: string,
): string {
  return `DROP FUNCTION ${quoteIdent(schema)}.${quoteIdent(name)}(${args})`
}
