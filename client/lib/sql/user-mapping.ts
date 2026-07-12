import {
  alterOptionsClause,
  optionsClause,
  quoteIdent,
} from "@/lib/sql/utils"

const specialUsers = [
  "PUBLIC",
  "CURRENT_USER",
  "CURRENT_ROLE",
  "SESSION_USER",
  "USER",
]

function userTarget(user: string): string {
  const upper = user.toUpperCase()
  return specialUsers.includes(upper) ? upper : quoteIdent(user)
}

export type CreateUserMappingOptions = {
  user: string
  server: string
  options?: [string, string][]
}

export function createUserMappingSql(
  options: CreateUserMappingOptions,
): string {
  if (!options.user) throw new Error("User must not be empty")
  const parts = [
    `CREATE USER MAPPING FOR ${userTarget(options.user)}`,
    `SERVER ${quoteIdent(options.server)}`,
  ]
  if (options.options?.length) {
    parts.push(`OPTIONS (${optionsClause(options.options)})`)
  }
  return parts.join("\n")
}

export type AlterUserMappingChanges = {
  user: string
  server: string
  currentOptions: [string, string][]
  options: [string, string][]
}

export function alterUserMappingSql(
  changes: AlterUserMappingChanges,
): string[] {
  const body = alterOptionsClause(changes.currentOptions, changes.options)
  if (!body) return []
  const target = `ALTER USER MAPPING FOR ${userTarget(changes.user)} SERVER ${quoteIdent(changes.server)}`
  return [`${target} OPTIONS (${body})`]
}

export function dropUserMappingSql(user: string, server: string): string {
  return `DROP USER MAPPING FOR ${userTarget(user)} SERVER ${quoteIdent(server)}`
}
