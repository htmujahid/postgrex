import { quoteIdent, quoteLiteral, quoteQualified } from "@/lib/sql/utils"

export const eventTriggerEvents = [
  "ddl_command_start",
  "ddl_command_end",
  "sql_drop",
  "table_rewrite",
  "login",
] as const

export type CreateEventTriggerOptions = {
  name: string
  event: string
  function: string
  tags?: string[]
}

export function createEventTriggerSql(
  options: CreateEventTriggerOptions,
): string {
  if (!options.function) {
    throw new Error("Function must not be empty")
  }
  const parts = [
    `CREATE EVENT TRIGGER ${quoteIdent(options.name)}`,
    `ON ${options.event}`,
  ]
  if (options.tags?.length) {
    parts.push(`WHEN TAG IN (${options.tags.map(quoteLiteral).join(", ")})`)
  }
  parts.push(`EXECUTE FUNCTION ${quoteQualified(options.function)}()`)
  return parts.join("\n")
}

export type EventTriggerStatus = "enabled" | "disabled" | "replica" | "always"

export const eventTriggerStatuses: EventTriggerStatus[] = [
  "enabled",
  "disabled",
  "replica",
  "always",
]

const enableClauses: Record<EventTriggerStatus, string> = {
  enabled: "ENABLE",
  disabled: "DISABLE",
  replica: "ENABLE REPLICA",
  always: "ENABLE ALWAYS",
}

export type AlterEventTriggerChanges = {
  name: string
  rename?: string
  owner?: string
  enabled?: EventTriggerStatus
}

export function alterEventTriggerSql(
  changes: AlterEventTriggerChanges,
): string[] {
  const target = `ALTER EVENT TRIGGER ${quoteIdent(changes.name)}`
  const statements: string[] = []

  if (changes.enabled) {
    statements.push(`${target} ${enableClauses[changes.enabled]}`)
  }
  if (changes.owner) {
    statements.push(`${target} OWNER TO ${quoteIdent(changes.owner)}`)
  }
  if (changes.rename) {
    statements.push(`${target} RENAME TO ${quoteIdent(changes.rename)}`)
  }

  return statements
}

export function dropEventTriggerSql(name: string): string {
  return `DROP EVENT TRIGGER ${quoteIdent(name)}`
}
