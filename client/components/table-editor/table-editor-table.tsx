import { useEffect, useMemo, useState } from "react"
import { useMutation } from "@tanstack/react-query"
import {
  DataGrid,
  SelectColumn,
  type Column,
  type RenderEditCellProps,
  type RowsChangeData,
} from "react-data-grid"
import "react-data-grid/lib/styles.css"
import { FingerprintIcon, KeyRoundIcon, Link2Icon } from "lucide-react"
import { toast } from "sonner"

import type { ColumnInfo } from "@/data/columns"
import { runQuery, TABLE_ROW_ID_COLUMN, type StatementResult } from "@/data/query"
import { ApiError } from "@/lib/api"
import { quoteIdent, quoteLiteral } from "@/lib/sql/utils"
import { formatCell } from "@/components/query/results-table"

type RowData = Record<string, unknown> & { __rdgIndex: number }

function buildRows(result: StatementResult): RowData[] {
  return result.rows.map((row, index) => ({
    ...Object.fromEntries(result.columns.map((name, i) => [name, row[i]])),
    __rdgIndex: index,
  }))
}

function toEditableValue(value: unknown): string {
  if (value === null || value === undefined) return ""
  if (typeof value === "object") return JSON.stringify(value)
  return String(value)
}

function updateCellSql(
  schema: string,
  table: string,
  column: string,
  dataType: string | undefined,
  value: string,
  ctid: string,
): string {
  const target = `${quoteIdent(schema)}.${quoteIdent(table)}`
  const assignment =
    value === ""
      ? `${quoteIdent(column)} = NULL`
      : `${quoteIdent(column)} = ${quoteLiteral(value)}${dataType ? `::${dataType}` : ""}`
  return `UPDATE ${target} SET ${assignment} WHERE ctid = ${quoteLiteral(ctid)}::tid`
}

function autoFocusAndSelect(input: HTMLInputElement | null) {
  input?.focus()
  input?.select()
}

function renderTextEditCell({
  row,
  column,
  onRowChange,
  onClose,
}: RenderEditCellProps<RowData>) {
  return (
    <input
      className="rdg-text-editor font-mono"
      ref={autoFocusAndSelect}
      value={toEditableValue(row[column.key])}
      onChange={(event) =>
        onRowChange({ ...row, [column.key]: event.target.value })
      }
      onBlur={() => onClose(true, false)}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose(false)
      }}
    />
  )
}

export function TableEditorTable({
  schema,
  table,
  result,
  columns,
  selectedRows,
  onSelectedRowsChange,
}: {
  schema: string
  table: string
  result: StatementResult
  columns?: ColumnInfo[]
  selectedRows: ReadonlySet<number>
  onSelectedRowsChange: (selectedRows: ReadonlySet<number>) => void
}) {
  const [rows, setRows] = useState<RowData[]>(() => buildRows(result))

  useEffect(() => {
    setRows(buildRows(result))
  }, [result])

  const columnMeta = useMemo(() => {
    const map = new Map<string, ColumnInfo>()
    for (const column of columns ?? []) map.set(column.name, column)
    return map
  }, [columns])

  const updateMutation = useMutation({
    mutationFn: (sql: string) => runQuery(sql),
  })

  const handleRowsChange = (
    updatedRows: RowData[],
    data: RowsChangeData<RowData>,
  ) => {
    const previousRows = rows
    const columnKey = data.column.key
    const meta = columnMeta.get(columnKey)

    const normalizedRows = [...updatedRows]
    for (const index of data.indexes) {
      if (toEditableValue(normalizedRows[index]?.[columnKey]) === "") {
        normalizedRows[index] = { ...normalizedRows[index], [columnKey]: null }
      }
    }
    setRows(normalizedRows)

    for (const index of data.indexes) {
      const row = normalizedRows[index]
      const ctid = row[TABLE_ROW_ID_COLUMN]
      if (typeof ctid !== "string") continue

      const value = toEditableValue(row[columnKey])
      const sql = updateCellSql(schema, table, columnKey, meta?.dataType, value, ctid)

      updateMutation.mutate(sql, {
        onError: (error) => {
          setRows((current) => {
            const reverted = [...current]
            reverted[index] = previousRows[index]
            return reverted
          })
          toast.error(`Could not update ${columnKey}`, {
            description:
              error instanceof ApiError
                ? (error.detail ?? error.message)
                : error.message,
          })
        },
      })
    }
  }

  const gridColumns = useMemo<Column<RowData>[]>(
    () => [
      { ...SelectColumn, frozen: false },
      ...result.columns
        .filter((name) => name !== TABLE_ROW_ID_COLUMN)
        .map((name): Column<RowData> => {
          const meta = columnMeta.get(name)
          return {
            key: name,
            name,
            resizable: true,
            editable: true,
            cellClass: "font-mono",
            renderHeaderCell: () => (
              <div className="flex flex-col gap-0.5 py-1">
                <div className="flex items-center gap-1">
                  {meta?.isPrimaryKey && (
                    <KeyRoundIcon
                      className="size-3 shrink-0 text-amber-500"
                      aria-label="Primary key"
                    />
                  )}
                  {meta?.isForeignKey && (
                    <Link2Icon
                      className="size-3 shrink-0 text-blue-500"
                      aria-label="Foreign key"
                    />
                  )}
                  {meta?.isUnique && !meta.isPrimaryKey && (
                    <FingerprintIcon
                      className="size-3 shrink-0 text-muted-foreground"
                      aria-label="Unique"
                    />
                  )}
                  <span className="truncate text-xs tracking-wider uppercase">
                    {name}
                  </span>
                </div>
                {meta && (
                  <span className="truncate font-mono text-[10px] font-normal normal-case text-muted-foreground/70">
                    {meta.dataType}
                  </span>
                )}
              </div>
            ),
            renderCell: ({ row }) => formatCell(row[name]),
            renderEditCell: renderTextEditCell,
          }
        }),
    ],
    [result.columns, columnMeta],
  )

  return (
    <DataGrid
      className="rdg-postgrex h-full"
      columns={gridColumns}
      rows={rows}
      onRowsChange={handleRowsChange}
      rowKeyGetter={(row) => row.__rdgIndex}
      selectedRows={selectedRows}
      onSelectedRowsChange={onSelectedRowsChange}
      headerRowHeight={44}
      rowHeight={32}
      renderers={{
        noRowsFallback: (
          <div className="col-span-full flex items-center justify-center py-8 text-sm text-muted-foreground">
            Query returned no rows.
          </div>
        ),
      }}
    />
  )
}
