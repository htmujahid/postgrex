import { queryOptions } from "@tanstack/react-query"

import { api, ApiError } from "@/lib/api"
import {
  exportTableSql,
  importTableSql,
  type CopyOptions,
} from "@/lib/sql/import-export"

export type { CopyFormat, CopyOptions } from "@/lib/sql/import-export"

export type ImportExportOptions = {
  tables: { name: string }[]
}

export const importExportOptionsQuery = queryOptions({
  queryKey: ["import-export", "options"],
  queryFn: () => api.get<ImportExportOptions>("/api/import-export/options"),
})

const FILE_EXTENSIONS: Record<CopyOptions["format"], string> = {
  csv: "csv",
  text: "tsv",
  binary: "dat",
}

function tableName(qualified: string): string {
  return qualified.slice(qualified.indexOf(".") + 1)
}

export async function exportTable(
  options: CopyOptions,
): Promise<{ blob: Blob; filename: string }> {
  const sql = exportTableSql(options)
  const filename = `${tableName(options.table)}.${FILE_EXTENSIONS[options.format]}`
  const params = new URLSearchParams({ sql, filename, format: options.format })
  const res = await fetch(`/api/import-export/export?${params}`)
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new ApiError(
      res.status,
      body?.error ?? `Request failed (${res.status})`,
      body?.detail,
    )
  }
  return { blob: await res.blob(), filename }
}

export async function importTable(
  options: CopyOptions,
  file: File,
): Promise<{ rowCount: number }> {
  const sql = importTableSql(options)
  const params = new URLSearchParams({ sql })
  const res = await fetch(`/api/import-export/import?${params}`, {
    method: "POST",
    headers: { "Content-Type": "application/octet-stream" },
    body: file,
  })
  const body = await res.json().catch(() => null)
  if (!res.ok) {
    throw new ApiError(
      res.status,
      body?.error ?? `Request failed (${res.status})`,
      body?.detail,
    )
  }
  return body as { rowCount: number }
}
