import { quoteIdent, quoteQualified } from "@/lib/sql/utils"

export const policyCommands = [
  "ALL",
  "SELECT",
  "INSERT",
  "UPDATE",
  "DELETE",
] as const

export type PolicyCommand = (typeof policyCommands)[number]

function roleList(roles: string[]): string {
  return roles
    .map((role) =>
      role.toLowerCase() === "public" ? "PUBLIC" : quoteIdent(role),
    )
    .join(", ")
}

export type CreatePolicyOptions = {
  name: string
  table: string
  command?: PolicyCommand
  type?: "permissive" | "restrictive"
  roles?: string[]
  using?: string
  withCheck?: string
}

export function createPolicySql(options: CreatePolicyOptions): string {
  if (!options.name || !options.table) {
    throw new Error("Name and table must not be empty")
  }
  const parts = [
    `CREATE POLICY ${quoteIdent(options.name)} ON ${quoteQualified(options.table)}`,
  ]
  if (options.type === "restrictive") {
    parts.push("AS RESTRICTIVE")
  }
  if (options.command && options.command !== "ALL") {
    parts.push(`FOR ${options.command}`)
  }
  if (options.roles?.length) {
    parts.push(`TO ${roleList(options.roles)}`)
  }
  const using = options.using?.trim()
  if (using) {
    parts.push(`USING (${using})`)
  }
  const withCheck = options.withCheck?.trim()
  if (withCheck) {
    parts.push(`WITH CHECK (${withCheck})`)
  }
  return parts.join("\n")
}

export type AlterPolicyChanges = {
  table: string
  name: string
  rename?: string
  roles?: string[]
  using?: string
  withCheck?: string
}

export function alterPolicySql(changes: AlterPolicyChanges): string[] {
  const target = `ALTER POLICY ${quoteIdent(changes.name)} ON ${quoteQualified(changes.table)}`
  const statements: string[] = []

  const clauses: string[] = []
  if (changes.roles?.length) {
    clauses.push(`TO ${roleList(changes.roles)}`)
  }
  const using = changes.using?.trim()
  if (using) {
    clauses.push(`USING (${using})`)
  }
  const withCheck = changes.withCheck?.trim()
  if (withCheck) {
    clauses.push(`WITH CHECK (${withCheck})`)
  }
  if (clauses.length) {
    statements.push(`${target} ${clauses.join(" ")}`)
  }
  if (changes.rename) {
    statements.push(`${target} RENAME TO ${quoteIdent(changes.rename)}`)
  }

  return statements
}

export function dropPolicySql(table: string, name: string): string {
  return `DROP POLICY ${quoteIdent(name)} ON ${quoteQualified(table)}`
}
