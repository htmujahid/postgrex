import { quoteIdent } from "@/lib/sql/utils"

function sqlBigint(value: string): string {
  const trimmed = value.trim()
  if (!/^-?\d+$/.test(trimmed)) {
    throw new Error(`Expected an integer, got ${value}`)
  }
  return trimmed
}

function target(schema: string | undefined, name: string): string {
  return schema ? `${quoteIdent(schema)}.${quoteIdent(name)}` : quoteIdent(name)
}

export type CreateSequenceOptions = {
  schema?: string
  name: string
  as?: string
  increment?: string
  minValue?: string
  maxValue?: string
  start?: string
  cache?: string
  cycle?: boolean
}

export function createSequenceSql(options: CreateSequenceOptions): string {
  const clauses: string[] = []
  if (options.as) clauses.push(`AS ${options.as}`)
  if (options.increment) {
    clauses.push(`INCREMENT BY ${sqlBigint(options.increment)}`)
  }
  if (options.minValue) clauses.push(`MINVALUE ${sqlBigint(options.minValue)}`)
  if (options.maxValue) clauses.push(`MAXVALUE ${sqlBigint(options.maxValue)}`)
  if (options.start) clauses.push(`START WITH ${sqlBigint(options.start)}`)
  if (options.cache) clauses.push(`CACHE ${sqlBigint(options.cache)}`)
  if (options.cycle) clauses.push("CYCLE")

  const create = `CREATE SEQUENCE ${target(options.schema, options.name)}`
  return clauses.length ? `${create}\n${clauses.join("\n")}` : create
}

export type AlterSequenceChanges = {
  schema: string
  name: string
  rename?: string
  owner?: string
  setSchema?: string
  increment?: string
  minValue?: string
  maxValue?: string
  cache?: string
  cycle?: boolean
  restart?: string
}

export function alterSequenceSql(changes: AlterSequenceChanges): string[] {
  const original = `ALTER SEQUENCE ${target(changes.schema, changes.name)}`
  const statements: string[] = []

  const values: string[] = []
  if (changes.increment) {
    values.push(`INCREMENT BY ${sqlBigint(changes.increment)}`)
  }
  if (changes.minValue) values.push(`MINVALUE ${sqlBigint(changes.minValue)}`)
  if (changes.maxValue) values.push(`MAXVALUE ${sqlBigint(changes.maxValue)}`)
  if (changes.cache) values.push(`CACHE ${sqlBigint(changes.cache)}`)
  if (changes.cycle !== undefined) {
    values.push(changes.cycle ? "CYCLE" : "NO CYCLE")
  }
  if (changes.restart) values.push(`RESTART WITH ${sqlBigint(changes.restart)}`)
  if (values.length) {
    statements.push(`${original} ${values.join(" ")}`)
  }

  if (changes.owner) {
    statements.push(`${original} OWNER TO ${quoteIdent(changes.owner)}`)
  }
  if (changes.rename) {
    statements.push(`${original} RENAME TO ${quoteIdent(changes.rename)}`)
  }
  if (changes.setSchema) {
    const renamed = target(changes.schema, changes.rename ?? changes.name)
    statements.push(
      `ALTER SEQUENCE ${renamed} SET SCHEMA ${quoteIdent(changes.setSchema)}`,
    )
  }

  return statements
}

export function dropSequenceSql(schema: string, name: string): string {
  return `DROP SEQUENCE ${target(schema, name)}`
}
