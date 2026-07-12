export type CreateCastOptions = {
  source: string
  target: string
  method: "function" | "binary" | "inout"
  function?: string
  context?: "assignment" | "implicit"
}

export function createCastSql(options: CreateCastOptions): string {
  const source = options.source.trim()
  const target = options.target.trim()
  if (!source || !target) {
    throw new Error("Source and target types must not be empty")
  }

  let method: string
  if (options.method === "function") {
    const fn = options.function?.trim()
    if (!fn) {
      throw new Error("A cast with method function needs a function")
    }
    method = `WITH FUNCTION ${fn}`
  } else if (options.method === "binary") {
    method = "WITHOUT FUNCTION"
  } else {
    method = "WITH INOUT"
  }

  const context =
    options.context === "assignment"
      ? "\nAS ASSIGNMENT"
      : options.context === "implicit"
        ? "\nAS IMPLICIT"
        : ""

  return `CREATE CAST (${source} AS ${target})\n${method}${context}`
}

export function dropCastSql(source: string, target: string): string {
  return `DROP CAST (${source.trim()} AS ${target.trim()})`
}
