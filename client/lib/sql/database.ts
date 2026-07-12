import { quoteIdent, quoteLiteral, sqlInteger } from "@/lib/sql/utils"

export type CreateDatabaseOptions = {
  name: string
  owner?: string
  template?: string
  encoding?: string
  strategy?: string
  tablespace?: string
  locale?: string
  lcCollate?: string
  lcCtype?: string
  localeProvider?: string
  builtinLocale?: string
  icuLocale?: string
  icuRules?: string
  collationVersion?: string
  connectionLimit?: number
  oid?: number
  allowConnections?: boolean
  isTemplate?: boolean
}

export function createDatabaseSql(options: CreateDatabaseOptions): string {
  const clauses: string[] = []
  const ident = (keyword: string, value: string | undefined) => {
    if (value) clauses.push(`${keyword} = ${quoteIdent(value)}`)
  }
  const literal = (keyword: string, value: string | undefined) => {
    if (value) clauses.push(`${keyword} = ${quoteLiteral(value)}`)
  }

  ident("OWNER", options.owner)
  ident("TEMPLATE", options.template)
  literal("ENCODING", options.encoding)
  literal("STRATEGY", options.strategy)
  ident("TABLESPACE", options.tablespace)
  literal("LOCALE", options.locale)
  literal("LC_COLLATE", options.lcCollate)
  literal("LC_CTYPE", options.lcCtype)
  literal("LOCALE_PROVIDER", options.localeProvider)
  literal("BUILTIN_LOCALE", options.builtinLocale)
  literal("ICU_LOCALE", options.icuLocale)
  literal("ICU_RULES", options.icuRules)
  literal("COLLATION_VERSION", options.collationVersion)
  if (options.connectionLimit !== undefined) {
    clauses.push(`CONNECTION LIMIT = ${sqlInteger(options.connectionLimit)}`)
  }
  if (options.oid !== undefined) {
    clauses.push(`OID = ${sqlInteger(options.oid)}`)
  }
  if (options.allowConnections !== undefined) {
    clauses.push(`ALLOW_CONNECTIONS = ${options.allowConnections}`)
  }
  if (options.isTemplate !== undefined) {
    clauses.push(`IS_TEMPLATE = ${options.isTemplate}`)
  }

  const create = `CREATE DATABASE ${quoteIdent(options.name)}`
  return clauses.length ? `${create}\nWITH ${clauses.join("\n     ")}` : create
}

export type AlterDatabaseChanges = {
  name: string
  rename?: string
  owner?: string
  tablespace?: string
  allowConnections?: boolean
  connectionLimit?: number
  isTemplate?: boolean
  refreshCollationVersion?: boolean
}

export function alterDatabaseSql(changes: AlterDatabaseChanges): string[] {
  const target = `ALTER DATABASE ${quoteIdent(changes.name)}`
  const statements: string[] = []

  const options: string[] = []
  if (changes.allowConnections !== undefined) {
    options.push(`ALLOW_CONNECTIONS ${changes.allowConnections}`)
  }
  if (changes.connectionLimit !== undefined) {
    options.push(`CONNECTION LIMIT ${sqlInteger(changes.connectionLimit)}`)
  }
  if (changes.isTemplate !== undefined) {
    options.push(`IS_TEMPLATE ${changes.isTemplate}`)
  }
  if (options.length) {
    statements.push(`${target} WITH ${options.join(" ")}`)
  }

  if (changes.owner) {
    statements.push(`${target} OWNER TO ${quoteIdent(changes.owner)}`)
  }
  if (changes.tablespace) {
    statements.push(`${target} SET TABLESPACE ${quoteIdent(changes.tablespace)}`)
  }
  if (changes.refreshCollationVersion) {
    statements.push(`${target} REFRESH COLLATION VERSION`)
  }
  if (changes.rename) {
    statements.push(`${target} RENAME TO ${quoteIdent(changes.rename)}`)
  }

  return statements
}

export function dropDatabaseSql(name: string): string {
  return `DROP DATABASE ${quoteIdent(name)}`
}
