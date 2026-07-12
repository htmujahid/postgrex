import type { QueryRunResult, StatementResult } from "@/data/query"
import { Spinner } from "@/components/ui/spinner"

export type TerminalEntry = {
  prompt: string
  command: string
} & (
  | { kind: "pending" }
  | { kind: "result"; data: QueryRunResult }
  | { kind: "error"; message: string }
  | { kind: "info"; text: string }
)

function cellText(value: unknown): string {
  if (value === null || value === undefined) return ""
  const text = typeof value === "object" ? JSON.stringify(value) : String(value)
  const flat = text.replaceAll("\n", "\\n")
  return flat.length > 60 ? `${flat.slice(0, 59)}…` : flat
}

function formatResult(result: StatementResult): string {
  if (result.columns.length === 0) {
    return `${result.command}${result.rowCount != null ? ` ${result.rowCount}` : ""}`
  }
  const rows = result.rows.map((row) => row.map(cellText))
  const widths = result.columns.map((column, i) =>
    Math.max(column.length, ...rows.map((row) => row[i]?.length ?? 0)),
  )
  const line = (cells: string[]) =>
    cells.map((cell, i) => cell.padEnd(widths[i] ?? 0)).join(" | ")
  const count = result.rowCount ?? result.rows.length
  return [
    line(result.columns),
    widths.map((width) => "-".repeat(width)).join("-+-"),
    ...rows.map(line),
    `(${count} row${count === 1 ? "" : "s"})`,
    result.truncated ? `-- showing first ${result.rows.length} rows` : null,
  ]
    .filter((part) => part !== null)
    .join("\n")
}

function output(entry: TerminalEntry) {
  switch (entry.kind) {
    case "pending":
      return (
        <span className="flex items-center gap-2 text-muted-foreground">
          <Spinner className="size-3" />
          running…
        </span>
      )
    case "result":
      return (
        <span className="text-foreground/90">
          {entry.data.results.map(formatResult).join("\n\n")}
          {`\nTime: ${Math.max(1, Math.round(entry.data.durationMs))} ms`}
        </span>
      )
    case "error":
      return <span className="text-destructive">ERROR: {entry.message}</span>
    case "info":
      return <span className="text-muted-foreground">{entry.text}</span>
  }
}

export function TerminalEntryLine({ entry }: { entry: TerminalEntry }) {
  return (
    <div>
      <div>
        <span className="text-muted-foreground">{entry.prompt} </span>
        <span className="text-green-600 dark:text-green-400">
          {entry.command}
        </span>
      </div>
      <pre className="whitespace-pre-wrap">{output(entry)}</pre>
    </div>
  )
}
