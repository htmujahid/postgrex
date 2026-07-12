import { dollarQuote } from "@/lib/sql/function"
import { quoteIdent } from "@/lib/sql/utils"

export type CreateProcedureOptions = {
  schema: string
  name: string
  arguments?: string
  language: string
  security?: "definer"
  orReplace?: boolean
  body: string
}

export function createProcedureSql(options: CreateProcedureOptions): string {
  if (!options.body.trim()) throw new Error("Body must not be empty")

  const create = options.orReplace
    ? "CREATE OR REPLACE PROCEDURE"
    : "CREATE PROCEDURE"
  const target = `${quoteIdent(options.schema)}.${quoteIdent(options.name)}`
  const parts = [
    `${create} ${target}(${(options.arguments ?? "").trim()})`,
    `LANGUAGE ${quoteIdent(options.language)}`,
  ]
  if (options.security === "definer") {
    parts.push("SECURITY DEFINER")
  }
  parts.push(`AS ${dollarQuote(options.body)}`)
  return parts.join("\n")
}

export type AlterProcedureChanges = {
  schema: string
  name: string
  args: string
  security?: "definer" | "invoker"
  rename?: string
  owner?: string
  setSchema?: string
}

export function alterProcedureSql(changes: AlterProcedureChanges): string[] {
  const identity = (name: string) =>
    `${quoteIdent(changes.schema)}.${quoteIdent(name)}(${changes.args})`
  const statements: string[] = []

  if (changes.security) {
    statements.push(
      `ALTER PROCEDURE ${identity(changes.name)} SECURITY ${changes.security.toUpperCase()}`,
    )
  }
  if (changes.owner) {
    statements.push(
      `ALTER PROCEDURE ${identity(changes.name)} OWNER TO ${quoteIdent(changes.owner)}`,
    )
  }
  if (changes.rename) {
    statements.push(
      `ALTER PROCEDURE ${identity(changes.name)} RENAME TO ${quoteIdent(changes.rename)}`,
    )
  }
  if (changes.setSchema) {
    statements.push(
      `ALTER PROCEDURE ${identity(changes.rename ?? changes.name)} SET SCHEMA ${quoteIdent(changes.setSchema)}`,
    )
  }

  return statements
}

export function dropProcedureSql(
  schema: string,
  name: string,
  args: string,
): string {
  return `DROP PROCEDURE ${quoteIdent(schema)}.${quoteIdent(name)}(${args})`
}
