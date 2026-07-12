export function quoteIdent(name: string): string {
  if (!name) {
    throw new Error("Identifier must not be empty")
  }
  return `"${name.replaceAll('"', '""')}"`
}

export function quoteLiteral(value: string): string {
  return `'${value.replaceAll("'", "''")}'`
}

export function sqlInteger(value: number): string {
  if (!Number.isInteger(value)) {
    throw new Error(`Expected an integer, got ${value}`)
  }
  return String(value)
}

export function sqlNumber(value: string): string {
  const parsed = Number(value)
  if (value.trim() === "" || !Number.isFinite(parsed)) {
    throw new Error(`Expected a number, got ${value}`)
  }
  return String(parsed)
}

export function quoteQualified(value: string): string {
  const dot = value.indexOf(".")
  if (dot === -1) return quoteIdent(value)
  return `${quoteIdent(value.slice(0, dot))}.${quoteIdent(value.slice(dot + 1))}`
}

export function parseOptionsInput(input: string): [string, string][] {
  return input
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line): [string, string] => {
      const separator = line.indexOf("=")
      if (separator === -1) {
        throw new Error(`Expected "key = value", got "${line}"`)
      }
      return [line.slice(0, separator).trim(), line.slice(separator + 1).trim()]
    })
}

export function parseCatalogOptions(options: string[] | null): [string, string][] {
  return (options ?? []).map((option): [string, string] => {
    const separator = option.indexOf("=")
    return [option.slice(0, separator), option.slice(separator + 1)]
  })
}

export function formatOptionsInput(entries: [string, string][]): string {
  return entries.map(([key, value]) => `${key} = ${value}`).join("\n")
}

export function optionsClause(entries: [string, string][]): string {
  return entries
    .map(([key, value]) => `${quoteIdent(key)} ${quoteLiteral(value)}`)
    .join(", ")
}

export function alterOptionsClause(
  current: [string, string][],
  next: [string, string][],
): string {
  const currentMap = new Map(current)
  const nextMap = new Map(next)
  const items: string[] = []
  for (const [key, value] of next) {
    if (!currentMap.has(key)) {
      items.push(`ADD ${quoteIdent(key)} ${quoteLiteral(value)}`)
    } else if (currentMap.get(key) !== value) {
      items.push(`SET ${quoteIdent(key)} ${quoteLiteral(value)}`)
    }
  }
  for (const [key] of current) {
    if (!nextMap.has(key)) items.push(`DROP ${quoteIdent(key)}`)
  }
  return items.join(", ")
}
