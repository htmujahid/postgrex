import { quoteIdent, quoteQualified } from "@/lib/sql/utils"

export type CreateAccessMethodOptions = {
  name: string
  type: "table" | "index"
  handler: string
}

export function createAccessMethodSql(
  options: CreateAccessMethodOptions,
): string {
  if (!options.handler) {
    throw new Error("Handler must not be empty")
  }
  return [
    `CREATE ACCESS METHOD ${quoteIdent(options.name)}`,
    `TYPE ${options.type === "table" ? "TABLE" : "INDEX"}`,
    `HANDLER ${quoteQualified(options.handler)}`,
  ].join("\n")
}

export function dropAccessMethodSql(name: string): string {
  return `DROP ACCESS METHOD ${quoteIdent(name)}`
}
