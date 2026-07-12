function download(filename: string, content: string, mime: string) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }))
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

function csvCell(value: unknown): string {
  if (value === null || value === undefined) return ""
  const text = typeof value === "object" ? JSON.stringify(value) : String(value)
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export function exportCsv(
  filename: string,
  columns: string[],
  rows: unknown[][],
) {
  const lines = [
    columns.map(csvCell).join(","),
    ...rows.map((row) => row.map(csvCell).join(",")),
  ]
  download(filename, lines.join("\n"), "text/csv;charset=utf-8")
}

export function exportJson(
  filename: string,
  columns: string[],
  rows: unknown[][],
) {
  const records = rows.map((row) =>
    Object.fromEntries(columns.map((column, i) => [column, row[i] ?? null])),
  )
  download(filename, JSON.stringify(records, null, 2), "application/json")
}
