import { useEffect, useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"

import { columnsQuery } from "@/data/columns"
import { TABLE_ROW_ID_COLUMN, tableDataQuery } from "@/data/query"
import { schemasQuery } from "@/data/schemas"
import { tablesQuery } from "@/data/tables"
import { ApiError } from "@/lib/api"
import { DeleteRowsDialog } from "@/components/table-editor/delete-rows-dialog"
import { TableEditorTable } from "@/components/table-editor/table-editor-table"
import { TableEditorToolbar } from "@/components/table-editor/table-editor-toolbar"
import { Spinner } from "@/components/ui/spinner"
import { useSearchParamState } from "@/hooks/use-search-param-state"
import { useTableQueryParams } from "@/hooks/use-table-query-params"

export function TableEditorConsole() {
  const [schema, setSchema] = useSearchParamState("schema")
  const [tableParam, setTable] = useSearchParamState("table")
  const { data: schemas } = useQuery(schemasQuery)

  const { data: tables } = useQuery({
    ...tablesQuery(schema),
    enabled: schema !== "",
  })

  const table =
    tableParam && tables?.some((candidate) => candidate.name === tableParam)
      ? tableParam
      : ""

  const enabled = schema !== "" && table !== ""

  const { data: columns } = useQuery({
    ...columnsQuery(schema, table),
    enabled,
  })

  const queryParams = useTableQueryParams(columns)

  const {
    data,
    error,
    isLoading,
  } = useQuery({
    ...tableDataQuery(schema, table, {
      where: queryParams.whereColumn
        ? {
            column: queryParams.whereColumn,
            operator: queryParams.whereOperator,
            value: queryParams.whereValue,
          }
        : undefined,
      orderBy: queryParams.orderColumn
        ? { column: queryParams.orderColumn, direction: queryParams.orderDirection }
        : undefined,
      limit: queryParams.limit,
      offset: queryParams.offset,
    }),
    enabled,
  })

  const display = data?.results.findLast((result) => result.columns.length > 0)

  const [selectedRows, setSelectedRows] = useState<ReadonlySet<number>>(
    () => new Set(),
  )
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  useEffect(() => {
    setSelectedRows(new Set())
  }, [display])

  const selectedCtids = useMemo(() => {
    if (!display) return []
    const ctidIndex = display.columns.indexOf(TABLE_ROW_ID_COLUMN)
    if (ctidIndex === -1) return []
    return Array.from(selectedRows, (index) =>
      String(display.rows[index]?.[ctidIndex]),
    )
  }, [display, selectedRows])

  return (
    <>
      <TableEditorToolbar
        schema={schema}
        table={table}
        schemas={schemas}
        tables={tables}
        columns={columns}
        onSchemaChange={setSchema}
        onTableChange={setTable}
        selectedCount={selectedRows.size}
        onDeleteClick={() => setDeleteDialogOpen(true)}
      />
      <div className="min-h-0 flex-1 overflow-hidden">
        {!enabled ? (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            Select a schema and table to view data.
          </div>
        ) : isLoading ? (
          <div className="flex h-full items-center justify-center gap-2 text-sm text-muted-foreground">
            <Spinner />
            Loading…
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
          <TableEditorTable
            schema={schema}
            table={table}
            result={display}
            columns={columns}
            selectedRows={selectedRows}
            onSelectedRowsChange={setSelectedRows}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            No data.
          </div>
        )}
      </div>
      {enabled && (
        <DeleteRowsDialog
          schema={schema}
          table={table}
          ctids={selectedCtids}
          open={deleteDialogOpen}
          onOpenChange={setDeleteDialogOpen}
          onDeleted={() => setSelectedRows(new Set())}
        />
      )}
    </>
  )
}
