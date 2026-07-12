import type { QueryRunResult, StatementResult } from "@/data/query"
import { ApiError } from "@/lib/api"
import { ResultsTable } from "@/components/query/results-table"
import { Spinner } from "@/components/ui/spinner"

export function QueryResults({
  data,
  display,
  error,
  isPending,
  isIdle,
}: {
  data?: QueryRunResult
  display?: StatementResult
  error: Error | null
  isPending: boolean
  isIdle: boolean
}) {
  const last = data?.results.at(-1)

  const statusText = data
    ? [
        data.results.length > 1 && `${data.results.length} statements`,
        display
          ? `${display.rows.length.toLocaleString()} rows fetched${
              display.truncated
                ? ` of ${(display.rowCount ?? 0).toLocaleString()}`
                : ""
            }`
          : last && `${last.command} · ${last.rowCount ?? 0} rows affected`,
        `${Math.max(1, Math.round(data.durationMs))} ms`,
      ]
        .filter(Boolean)
        .join(" · ")
    : "Run a query to see results · Ctrl+Enter"

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center justify-between border-b px-4 py-1.5 text-xs text-muted-foreground">
        <span>Results</span>
        <span>{statusText}</span>
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        {isPending ? (
          <div className="flex h-full items-center justify-center gap-2 text-sm text-muted-foreground">
            <Spinner />
            Running…
          </div>
        ) : error ? (
          <div className="space-y-1 p-4 font-mono text-sm">
            <p className="text-destructive">
              {error instanceof ApiError
                ? (error.detail ?? error.message)
                : error.message}
            </p>
          </div>
        ) : display ? (
          <ResultsTable result={display} />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            {isIdle
              ? "No results yet."
              : `${last?.command ?? "Statement"} executed successfully.`}
          </div>
        )}
      </div>
    </div>
  )
}
