import { quoteIdent, quoteLiteral } from "@/lib/sql/utils"

export type CreateConversionOptions = {
  schema: string
  name: string
  forEncoding: string
  toEncoding: string
  function: string
  isDefault?: boolean
}

export function createConversionSql(options: CreateConversionOptions): string {
  const fn = options.function.trim()
  if (!options.forEncoding || !options.toEncoding || !fn) {
    throw new Error("Source encoding, destination encoding and function are required")
  }
  const create = options.isDefault
    ? "CREATE DEFAULT CONVERSION"
    : "CREATE CONVERSION"
  return [
    `${create} ${quoteIdent(options.schema)}.${quoteIdent(options.name)}`,
    `FOR ${quoteLiteral(options.forEncoding)} TO ${quoteLiteral(options.toEncoding)}`,
    `FROM ${fn}`,
  ].join("\n")
}

export type AlterConversionChanges = {
  schema: string
  name: string
  rename?: string
  owner?: string
  setSchema?: string
}

export function alterConversionSql(changes: AlterConversionChanges): string[] {
  const target = `ALTER CONVERSION ${quoteIdent(changes.schema)}.${quoteIdent(changes.name)}`
  const statements: string[] = []

  if (changes.owner) {
    statements.push(`${target} OWNER TO ${quoteIdent(changes.owner)}`)
  }
  if (changes.rename) {
    statements.push(`${target} RENAME TO ${quoteIdent(changes.rename)}`)
  }
  if (changes.setSchema) {
    statements.push(
      `ALTER CONVERSION ${quoteIdent(changes.schema)}.${quoteIdent(changes.rename ?? changes.name)} SET SCHEMA ${quoteIdent(changes.setSchema)}`,
    )
  }

  return statements
}

export function dropConversionSql(schema: string, name: string): string {
  return `DROP CONVERSION ${quoteIdent(schema)}.${quoteIdent(name)}`
}
