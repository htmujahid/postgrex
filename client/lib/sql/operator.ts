import { quoteIdent } from "@/lib/sql/utils"

const operatorNamePattern = /^[+\-*/<>=~!@#%^&|`?]+$/

function operatorName(name: string): string {
  if (!operatorNamePattern.test(name)) {
    throw new Error(`Invalid operator name: ${name}`)
  }
  return name
}

export type CreateOperatorOptions = {
  schema: string
  name: string
  function: string
  leftType?: string
  rightType?: string
  commutator?: string
  negator?: string
}

export function createOperatorSql(options: CreateOperatorOptions): string {
  if (!options.function.trim()) {
    throw new Error("Function must not be empty")
  }
  if (!options.leftType && !options.rightType) {
    throw new Error("An operator needs at least one argument type")
  }
  const clauses = [`FUNCTION = ${options.function.trim()}`]
  if (options.leftType) {
    clauses.push(`LEFTARG = ${options.leftType.trim()}`)
  }
  if (options.rightType) {
    clauses.push(`RIGHTARG = ${options.rightType.trim()}`)
  }
  if (options.commutator) {
    clauses.push(`COMMUTATOR = ${operatorName(options.commutator)}`)
  }
  if (options.negator) {
    clauses.push(`NEGATOR = ${operatorName(options.negator)}`)
  }
  const target = `${quoteIdent(options.schema)}.${operatorName(options.name)}`
  return `CREATE OPERATOR ${target} (\n  ${clauses.join(",\n  ")}\n)`
}

function operatorTarget(
  schema: string,
  name: string,
  leftType: string | null,
  rightType: string | null,
): string {
  const left = leftType?.trim() || "NONE"
  const right = rightType?.trim() || "NONE"
  return `${quoteIdent(schema)}.${operatorName(name)} (${left}, ${right})`
}

export type AlterOperatorChanges = {
  schema: string
  name: string
  leftType: string | null
  rightType: string | null
  owner?: string
  setSchema?: string
}

export function alterOperatorSql(changes: AlterOperatorChanges): string[] {
  const target = `ALTER OPERATOR ${operatorTarget(changes.schema, changes.name, changes.leftType, changes.rightType)}`
  const statements: string[] = []

  if (changes.owner) {
    statements.push(`${target} OWNER TO ${quoteIdent(changes.owner)}`)
  }
  if (changes.setSchema) {
    statements.push(`${target} SET SCHEMA ${quoteIdent(changes.setSchema)}`)
  }

  return statements
}

export function dropOperatorSql(
  schema: string,
  name: string,
  leftType: string | null,
  rightType: string | null,
): string {
  return `DROP OPERATOR ${operatorTarget(schema, name, leftType, rightType)}`
}
