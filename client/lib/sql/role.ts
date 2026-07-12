import { quoteIdent, quoteLiteral, sqlInteger } from "@/lib/sql/utils"

type RoleFlags = {
  superuser?: boolean
  createDb?: boolean
  createRole?: boolean
  inherit?: boolean
  login?: boolean
  replication?: boolean
  bypassRls?: boolean
}

export type RoleAttributes = RoleFlags & {
  connectionLimit?: number
  password?: string
  validUntil?: string
}

export type CreateRoleOptions = RoleAttributes & {
  name: string
  memberOf?: string[]
}

const flagKeywords: [keyof RoleFlags, string][] = [
  ["superuser", "SUPERUSER"],
  ["createDb", "CREATEDB"],
  ["createRole", "CREATEROLE"],
  ["inherit", "INHERIT"],
  ["login", "LOGIN"],
  ["replication", "REPLICATION"],
  ["bypassRls", "BYPASSRLS"],
]

function attributeClauses(attributes: RoleAttributes): string[] {
  const clauses: string[] = []
  for (const [key, keyword] of flagKeywords) {
    const value = attributes[key]
    if (value !== undefined) clauses.push(value ? keyword : `NO${keyword}`)
  }
  if (attributes.connectionLimit !== undefined) {
    clauses.push(`CONNECTION LIMIT ${sqlInteger(attributes.connectionLimit)}`)
  }
  if (attributes.password) {
    clauses.push(`PASSWORD ${quoteLiteral(attributes.password)}`)
  }
  if (attributes.validUntil) {
    clauses.push(`VALID UNTIL ${quoteLiteral(attributes.validUntil)}`)
  }
  return clauses
}

export function createRoleSql(options: CreateRoleOptions): string {
  const clauses = attributeClauses(options)
  if (options.memberOf?.length) {
    clauses.push(`IN ROLE ${options.memberOf.map(quoteIdent).join(", ")}`)
  }
  const create = `CREATE ROLE ${quoteIdent(options.name)}`
  return clauses.length ? `${create}\nWITH ${clauses.join("\n     ")}` : create
}

export type AlterRoleChanges = RoleAttributes & {
  name: string
  rename?: string
  grant?: string[]
  revoke?: string[]
}

export function alterRoleSql(changes: AlterRoleChanges): string[] {
  const target = `ALTER ROLE ${quoteIdent(changes.name)}`
  const statements: string[] = []

  const attributes = attributeClauses(changes)
  if (attributes.length) {
    statements.push(`${target} WITH ${attributes.join(" ")}`)
  }
  for (const role of changes.grant ?? []) {
    statements.push(`GRANT ${quoteIdent(role)} TO ${quoteIdent(changes.name)}`)
  }
  for (const role of changes.revoke ?? []) {
    statements.push(
      `REVOKE ${quoteIdent(role)} FROM ${quoteIdent(changes.name)}`,
    )
  }
  if (changes.rename) {
    statements.push(`${target} RENAME TO ${quoteIdent(changes.rename)}`)
  }

  return statements
}

export function dropRoleSql(name: string): string {
  return `DROP ROLE ${quoteIdent(name)}`
}
