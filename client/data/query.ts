import { api } from "@/lib/api"

export type StatementResult = {
  command: string
  rowCount: number | null
  columns: string[]
  rows: unknown[][]
  truncated: boolean
}

export type QueryRunResult = {
  durationMs: number
  results: StatementResult[]
}

export function runQuery(sql: string) {
  return api.post<QueryRunResult>("/api/query", { sql })
}
