import { quoteIdent, quoteQualified } from "@/lib/sql/utils"

export const triggerTimings = ["BEFORE", "AFTER", "INSTEAD OF"] as const
export const triggerEvents = [
  "INSERT",
  "UPDATE",
  "DELETE",
  "TRUNCATE",
] as const
export const triggerLevels = ["ROW", "STATEMENT"] as const

export type CreateTriggerOptions = {
  name: string
  table: string
  timing: (typeof triggerTimings)[number]
  events: string[]
  level: (typeof triggerLevels)[number]
  when?: string
  function: string
}

export function createTriggerSql(options: CreateTriggerOptions): string {
  if (!options.table) throw new Error("Table must not be empty")
  if (!options.events.length) throw new Error("At least one event is required")
  if (!options.function) throw new Error("Function must not be empty")
  const parts = [
    `CREATE TRIGGER ${quoteIdent(options.name)}`,
    `${options.timing} ${options.events.join(" OR ")}`,
    `ON ${quoteQualified(options.table)}`,
    `FOR EACH ${options.level}`,
  ]
  if (options.when?.trim()) {
    parts.push(`WHEN (${options.when.trim()})`)
  }
  parts.push(`EXECUTE FUNCTION ${quoteQualified(options.function)}()`)
  return parts.join("\n")
}

export type TriggerStatus = "enabled" | "disabled" | "replica" | "always"

export type AlterTriggerChanges = {
  table: string
  name: string
  rename?: string
  enabled?: TriggerStatus
}

const enableClauses: Record<TriggerStatus, string> = {
  enabled: "ENABLE TRIGGER",
  disabled: "DISABLE TRIGGER",
  replica: "ENABLE REPLICA TRIGGER",
  always: "ENABLE ALWAYS TRIGGER",
}

export function alterTriggerSql(changes: AlterTriggerChanges): string[] {
  const table = quoteQualified(changes.table)
  const statements: string[] = []

  if (changes.enabled) {
    statements.push(
      `ALTER TABLE ${table} ${enableClauses[changes.enabled]} ${quoteIdent(changes.name)}`,
    )
  }
  if (changes.rename) {
    statements.push(
      `ALTER TRIGGER ${quoteIdent(changes.name)} ON ${table} RENAME TO ${quoteIdent(changes.rename)}`,
    )
  }

  return statements
}

export function dropTriggerSql(table: string, name: string): string {
  return `DROP TRIGGER ${quoteIdent(name)} ON ${quoteQualified(table)}`
}
