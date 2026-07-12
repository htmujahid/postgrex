import { quoteIdent, quoteLiteral } from "@/lib/sql/utils"

export type CreateAggregateOptions = {
  schema: string
  name: string
  inputTypes: string
  sfunc: string
  stype: string
  finalfunc?: string
  initcond?: string
}

export function createAggregateSql(options: CreateAggregateOptions): string {
  const inputTypes = options.inputTypes.trim()
  const sfunc = options.sfunc.trim()
  const stype = options.stype.trim()
  if (!inputTypes) throw new Error("Input types must not be empty")
  if (!sfunc) throw new Error("Transition function must not be empty")
  if (!stype) throw new Error("State type must not be empty")

  const clauses = [`SFUNC = ${sfunc}`, `STYPE = ${stype}`]
  if (options.finalfunc?.trim()) {
    clauses.push(`FINALFUNC = ${options.finalfunc.trim()}`)
  }
  if (options.initcond !== undefined && options.initcond !== "") {
    clauses.push(`INITCOND = ${quoteLiteral(options.initcond)}`)
  }

  const target = `${quoteIdent(options.schema)}.${quoteIdent(options.name)}`
  return `CREATE AGGREGATE ${target}(${inputTypes}) (\n  ${clauses.join(",\n  ")}\n)`
}

export type AlterAggregateChanges = {
  schema: string
  name: string
  args: string
  rename?: string
  owner?: string
  setSchema?: string
}

export function alterAggregateSql(changes: AlterAggregateChanges): string[] {
  const identity = (name: string) =>
    `${quoteIdent(changes.schema)}.${quoteIdent(name)}(${changes.args})`
  const statements: string[] = []

  if (changes.owner) {
    statements.push(
      `ALTER AGGREGATE ${identity(changes.name)} OWNER TO ${quoteIdent(changes.owner)}`,
    )
  }
  if (changes.rename) {
    statements.push(
      `ALTER AGGREGATE ${identity(changes.name)} RENAME TO ${quoteIdent(changes.rename)}`,
    )
  }
  if (changes.setSchema) {
    statements.push(
      `ALTER AGGREGATE ${identity(changes.rename ?? changes.name)} SET SCHEMA ${quoteIdent(changes.setSchema)}`,
    )
  }

  return statements
}

export function dropAggregateSql(
  schema: string,
  name: string,
  args: string,
): string {
  return `DROP AGGREGATE ${quoteIdent(schema)}.${quoteIdent(name)}(${args})`
}
