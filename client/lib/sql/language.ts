import { quoteIdent, quoteQualified } from "@/lib/sql/utils"

export type CreateLanguageOptions = {
  name: string
  trusted?: boolean
  handler?: string
  inlineHandler?: string
  validator?: string
}

export function createLanguageSql(options: CreateLanguageOptions): string {
  const create = options.trusted ? "CREATE TRUSTED LANGUAGE" : "CREATE LANGUAGE"
  const clauses: string[] = []
  if (options.handler) {
    clauses.push(`HANDLER ${quoteQualified(options.handler)}`)
  }
  if (options.inlineHandler) {
    clauses.push(`INLINE ${quoteQualified(options.inlineHandler)}`)
  }
  if (options.validator) {
    clauses.push(`VALIDATOR ${quoteQualified(options.validator)}`)
  }
  const head = `${create} ${quoteIdent(options.name)}`
  return clauses.length ? `${head}\n${clauses.join("\n")}` : head
}

export type AlterLanguageChanges = {
  name: string
  rename?: string
  owner?: string
}

export function alterLanguageSql(changes: AlterLanguageChanges): string[] {
  const target = `ALTER LANGUAGE ${quoteIdent(changes.name)}`
  const statements: string[] = []

  if (changes.owner) {
    statements.push(`${target} OWNER TO ${quoteIdent(changes.owner)}`)
  }
  if (changes.rename) {
    statements.push(`${target} RENAME TO ${quoteIdent(changes.rename)}`)
  }

  return statements
}

export function dropLanguageSql(name: string): string {
  return `DROP LANGUAGE ${quoteIdent(name)}`
}
