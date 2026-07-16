import { quoteIdent, quoteLiteral } from "@/lib/sql/utils"

export type TableColumn = {
  name: string
  type: string
  notNull?: boolean
  default?: string
  generated?: string
  primaryKey?: boolean
}

export type CreateTableOptions = {
  schema: string
  name: string
  columns: TableColumn[]
}

export function createTableSql(options: CreateTableOptions): string {
  if (!options.columns.length) {
    throw new Error("A table needs at least one column")
  }
  const lines = options.columns.map((column) => {
    const type = column.type.trim()
    if (!column.name || !type) {
      throw new Error("Every column needs a name and a type")
    }
    let line = `${quoteIdent(column.name)} ${type}`
    if (column.notNull) line += " NOT NULL"
    if (column.default?.trim() && column.generated?.trim()) {
      throw new Error(
        "A column cannot have both a default and a generated expression",
      )
    }
    if (column.default?.trim()) line += ` DEFAULT ${column.default.trim()}`
    if (column.generated?.trim()) {
      line += ` GENERATED ALWAYS AS (${column.generated.trim()}) STORED`
    }
    return line
  })
  const primaryKey = options.columns
    .filter((column) => column.primaryKey)
    .map((column) => quoteIdent(column.name))
  if (primaryKey.length) {
    lines.push(`PRIMARY KEY (${primaryKey.join(", ")})`)
  }
  const target = `${quoteIdent(options.schema)}.${quoteIdent(options.name)}`
  return `CREATE TABLE ${target} (\n  ${lines.join(",\n  ")}\n)`
}

export type AlterTableChanges = {
  schema: string
  name: string
  rename?: string
  owner?: string
  setSchema?: string
}

export function alterTableSql(changes: AlterTableChanges): string[] {
  const target = `ALTER TABLE ${quoteIdent(changes.schema)}.${quoteIdent(changes.name)}`
  const statements: string[] = []

  if (changes.owner) {
    statements.push(`${target} OWNER TO ${quoteIdent(changes.owner)}`)
  }
  if (changes.rename) {
    statements.push(`${target} RENAME TO ${quoteIdent(changes.rename)}`)
  }
  if (changes.setSchema) {
    const renamed = `${quoteIdent(changes.schema)}.${quoteIdent(changes.rename ?? changes.name)}`
    statements.push(
      `ALTER TABLE ${renamed} SET SCHEMA ${quoteIdent(changes.setSchema)}`,
    )
  }

  return statements
}

export function dropTableSql(schema: string, name: string): string {
  return `DROP TABLE ${quoteIdent(schema)}.${quoteIdent(name)}`
}

export function deleteTableRowsSql(
  schema: string,
  name: string,
  ctids: string[],
): string {
  const target = `${quoteIdent(schema)}.${quoteIdent(name)}`
  const values = ctids.map((ctid) => quoteLiteral(ctid)).join(", ")
  return `DELETE FROM ${target} WHERE ctid = ANY (ARRAY[${values}]::tid[])`
}

export type InsertColumnValue = {
  column: string
  dataType: string | undefined
  value: string
  useDefault: boolean
}

export function insertRowSql(
  schema: string,
  name: string,
  values: InsertColumnValue[],
): string {
  const target = `${quoteIdent(schema)}.${quoteIdent(name)}`
  const included = values.filter((entry) => !entry.useDefault)
  if (!included.length) {
    return `INSERT INTO ${target} DEFAULT VALUES`
  }
  const names = included.map((entry) => quoteIdent(entry.column)).join(", ")
  const literals = included
    .map((entry) =>
      entry.value === ""
        ? "NULL"
        : `${quoteLiteral(entry.value)}${entry.dataType ? `::${entry.dataType}` : ""}`,
    )
    .join(", ")
  return `INSERT INTO ${target} (${names}) VALUES (${literals})`
}

export const FILTER_OPERATORS = [
  "=",
  "<>",
  ">",
  "<",
  ">=",
  "<=",
  "like",
  "ilike",
  "is null",
  "is not null",
] as const

export type FilterOperator = (typeof FILTER_OPERATORS)[number]

export type TableFilter = {
  column: string
  operator: FilterOperator
  value: string
}

export type TableSort = {
  column: string
  direction: "asc" | "desc"
}

export function whereClauseSql(filter: TableFilter | undefined): string {
  if (!filter?.column) return ""
  const column = quoteIdent(filter.column)
  switch (filter.operator) {
    case "is null":
      return `WHERE ${column} IS NULL`
    case "is not null":
      return `WHERE ${column} IS NOT NULL`
    case "like":
    case "ilike":
      return filter.value
        ? `WHERE ${column}::text ${filter.operator.toUpperCase()} ${quoteLiteral(filter.value)}`
        : ""
    default:
      return filter.value
        ? `WHERE ${column} ${filter.operator} ${quoteLiteral(filter.value)}`
        : ""
  }
}

export function orderByClauseSql(sort: TableSort | undefined): string {
  if (!sort?.column) return ""
  return `ORDER BY ${quoteIdent(sort.column)} ${sort.direction === "desc" ? "DESC" : "ASC"}`
}

export function limitClauseSql(limit: number | undefined): string {
  if (limit === undefined || !Number.isFinite(limit) || limit <= 0) return ""
  return `LIMIT ${Math.trunc(limit)}`
}

export function offsetClauseSql(offset: number | undefined): string {
  if (offset === undefined || !Number.isFinite(offset) || offset <= 0) return ""
  return `OFFSET ${Math.trunc(offset)}`
}
