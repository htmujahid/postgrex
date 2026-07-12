import { quoteLiteral, quoteQualified } from "@/lib/sql/utils"

export type CopyFormat = "csv" | "text" | "binary"

export type CopyOptions = {
  table: string
  format: CopyFormat
  header: boolean
  delimiter: string
  quote: string
  escape: string
  nullString: string
}

function copyWithClause(options: CopyOptions): string {
  const parts = [`FORMAT ${options.format}`]
  if (options.format === "binary") return parts.join(", ")
  parts.push(`DELIMITER ${quoteLiteral(options.delimiter)}`)
  parts.push(`NULL ${quoteLiteral(options.nullString)}`)
  if (options.format === "csv") {
    parts.push(`HEADER ${options.header}`)
    parts.push(`QUOTE ${quoteLiteral(options.quote)}`)
    parts.push(`ESCAPE ${quoteLiteral(options.escape)}`)
  }
  return parts.join(", ")
}

export function exportTableSql(options: CopyOptions): string {
  return `COPY ${quoteQualified(options.table)} TO STDOUT WITH (${copyWithClause(options)})`
}

export function importTableSql(options: CopyOptions): string {
  return `COPY ${quoteQualified(options.table)} FROM STDIN WITH (${copyWithClause(options)})`
}
