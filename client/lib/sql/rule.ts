import { quoteIdent, quoteQualified } from "@/lib/sql/utils"

export const ruleEvents = ["SELECT", "INSERT", "UPDATE", "DELETE"] as const

export type RuleEvent = (typeof ruleEvents)[number]

export type CreateRuleOptions = {
  name: string
  table: string
  event: RuleEvent
  condition?: string
  instead?: boolean
  command: string
}

export function createRuleSql(options: CreateRuleOptions): string {
  const command = options.command.trim()
  if (!options.name || !options.table || !command) {
    throw new Error("Name, table and command must not be empty")
  }
  const parts = [
    `CREATE RULE ${quoteIdent(options.name)} AS`,
    `ON ${options.event} TO ${quoteQualified(options.table)}`,
  ]
  const condition = options.condition?.trim()
  if (condition) {
    parts.push(`WHERE (${condition})`)
  }
  parts.push(`DO ${options.instead ? "INSTEAD " : ""}${command}`)
  return parts.join("\n")
}

export type AlterRuleChanges = {
  table: string
  name: string
  rename?: string
}

export function alterRuleSql(changes: AlterRuleChanges): string[] {
  const statements: string[] = []
  if (changes.rename) {
    statements.push(
      `ALTER RULE ${quoteIdent(changes.name)} ON ${quoteQualified(changes.table)} RENAME TO ${quoteIdent(changes.rename)}`,
    )
  }
  return statements
}

export function dropRuleSql(table: string, name: string): string {
  return `DROP RULE ${quoteIdent(name)} ON ${quoteQualified(table)}`
}
