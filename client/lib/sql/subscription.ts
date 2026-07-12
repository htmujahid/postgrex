import { quoteIdent, quoteLiteral } from "@/lib/sql/utils"

export type CreateSubscriptionOptions = {
  name: string
  connection: string
  publications: string[]
  connect?: boolean
  enabled?: boolean
  createSlot?: boolean
  copyData?: boolean
  slotName?: string
}

export function createSubscriptionSql(
  options: CreateSubscriptionOptions,
): string {
  if (!options.connection) throw new Error("Connection must not be empty")
  if (!options.publications.length) {
    throw new Error("At least one publication is required")
  }
  const parts = [
    `CREATE SUBSCRIPTION ${quoteIdent(options.name)}`,
    `CONNECTION ${quoteLiteral(options.connection)}`,
    `PUBLICATION ${options.publications.map(quoteIdent).join(", ")}`,
  ]
  const withOptions: string[] = []
  if (options.connect !== undefined) {
    withOptions.push(`connect = ${options.connect}`)
  }
  if (options.enabled !== undefined) {
    withOptions.push(`enabled = ${options.enabled}`)
  }
  if (options.createSlot !== undefined) {
    withOptions.push(`create_slot = ${options.createSlot}`)
  }
  if (options.copyData !== undefined) {
    withOptions.push(`copy_data = ${options.copyData}`)
  }
  if (options.slotName) {
    withOptions.push(`slot_name = ${quoteLiteral(options.slotName)}`)
  }
  if (withOptions.length) parts.push(`WITH (${withOptions.join(", ")})`)
  return parts.join("\n")
}

export type AlterSubscriptionChanges = {
  name: string
  rename?: string
  owner?: string
  connection?: string
  publications?: string[]
  enabled?: boolean
}

export function alterSubscriptionSql(
  changes: AlterSubscriptionChanges,
): string[] {
  const target = `ALTER SUBSCRIPTION ${quoteIdent(changes.name)}`
  const statements: string[] = []

  if (changes.connection) {
    statements.push(`${target} CONNECTION ${quoteLiteral(changes.connection)}`)
  }
  if (changes.publications?.length) {
    statements.push(
      `${target} SET PUBLICATION ${changes.publications.map(quoteIdent).join(", ")}`,
    )
  }
  if (changes.enabled !== undefined) {
    statements.push(`${target} ${changes.enabled ? "ENABLE" : "DISABLE"}`)
  }
  if (changes.owner) {
    statements.push(`${target} OWNER TO ${quoteIdent(changes.owner)}`)
  }
  if (changes.rename) {
    statements.push(`${target} RENAME TO ${quoteIdent(changes.rename)}`)
  }

  return statements
}

export function dropSubscriptionSql(name: string): string {
  return `DROP SUBSCRIPTION ${quoteIdent(name)}`
}
