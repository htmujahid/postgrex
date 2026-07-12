import { quoteIdent, quoteLiteral } from "@/lib/sql/utils"

export type TypeKind = "enum" | "composite" | "range"

export type CreateEnumTypeOptions = {
  kind: "enum"
  schema: string
  name: string
  labels: string[]
}

export type CreateCompositeTypeOptions = {
  kind: "composite"
  schema: string
  name: string
  attributes: { name: string; type: string }[]
}

export type CreateRangeTypeOptions = {
  kind: "range"
  schema: string
  name: string
  subtype: string
  subtypeOpclass?: string
  collation?: string
  canonical?: string
  subtypeDiff?: string
  multirangeTypeName?: string
}

export type CreateTypeOptions =
  | CreateEnumTypeOptions
  | CreateCompositeTypeOptions
  | CreateRangeTypeOptions

function qualified(schema: string, name: string): string {
  return `${quoteIdent(schema)}.${quoteIdent(name)}`
}

export function createTypeSql(options: CreateTypeOptions): string {
  const create = `CREATE TYPE ${qualified(options.schema, options.name)}`

  if (options.kind === "enum") {
    if (!options.labels.length) {
      throw new Error("An enum type needs at least one label")
    }
    const labels = options.labels.map((label) => quoteLiteral(label))
    return `${create} AS ENUM (\n  ${labels.join(",\n  ")}\n)`
  }

  if (options.kind === "composite") {
    if (!options.attributes.length) {
      throw new Error("A composite type needs at least one attribute")
    }
    const attributes = options.attributes.map(
      (attribute) => `${quoteIdent(attribute.name)} ${attribute.type.trim()}`,
    )
    return `${create} AS (\n  ${attributes.join(",\n  ")}\n)`
  }

  if (!options.subtype.trim()) {
    throw new Error("A range type needs a subtype")
  }
  const clauses = [`SUBTYPE = ${options.subtype.trim()}`]
  if (options.subtypeOpclass) {
    clauses.push(`SUBTYPE_OPCLASS = ${options.subtypeOpclass.trim()}`)
  }
  if (options.collation) {
    clauses.push(`COLLATION = ${quoteIdent(options.collation)}`)
  }
  if (options.canonical) {
    clauses.push(`CANONICAL = ${options.canonical.trim()}`)
  }
  if (options.subtypeDiff) {
    clauses.push(`SUBTYPE_DIFF = ${options.subtypeDiff.trim()}`)
  }
  if (options.multirangeTypeName) {
    clauses.push(
      `MULTIRANGE_TYPE_NAME = ${qualified(options.schema, options.multirangeTypeName)}`,
    )
  }
  return `${create} AS RANGE (\n  ${clauses.join(",\n  ")}\n)`
}

export type AlterTypeChanges = {
  schema: string
  name: string
  rename?: string
  owner?: string
  setSchema?: string
  addValues?: {
    value: string
    placement: "last" | "before" | "after"
    neighbor?: string
  }[]
  addAttributes?: { name: string; type: string }[]
}

export function alterTypeSql(changes: AlterTypeChanges): string[] {
  const target = `ALTER TYPE ${qualified(changes.schema, changes.name)}`
  const statements: string[] = []

  if (changes.owner) {
    statements.push(`${target} OWNER TO ${quoteIdent(changes.owner)}`)
  }
  for (const added of changes.addValues ?? []) {
    let statement = `${target} ADD VALUE IF NOT EXISTS ${quoteLiteral(added.value)}`
    if (added.placement !== "last" && added.neighbor) {
      statement += ` ${added.placement === "before" ? "BEFORE" : "AFTER"} ${quoteLiteral(added.neighbor)}`
    }
    statements.push(statement)
  }
  for (const attribute of changes.addAttributes ?? []) {
    statements.push(
      `${target} ADD ATTRIBUTE ${quoteIdent(attribute.name)} ${attribute.type.trim()}`,
    )
  }
  if (changes.rename) {
    statements.push(`${target} RENAME TO ${quoteIdent(changes.rename)}`)
  }
  if (changes.setSchema) {
    statements.push(
      `ALTER TYPE ${qualified(changes.schema, changes.rename ?? changes.name)} SET SCHEMA ${quoteIdent(changes.setSchema)}`,
    )
  }

  return statements
}

export function dropTypeSql(schema: string, name: string): string {
  return `DROP TYPE ${qualified(schema, name)}`
}
