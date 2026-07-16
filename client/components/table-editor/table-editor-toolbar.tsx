import { Trash2Icon } from "lucide-react"

import type { ColumnInfo } from "@/data/columns"
import type { SchemaInfo } from "@/data/schemas"
import type { TableInfo } from "@/data/tables"
import { FILTER_OPERATORS, type FilterOperator } from "@/lib/sql/table"
import { CreateRowDrawer } from "@/components/table-editor/create-row-drawer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useTableQueryParams } from "@/hooks/use-table-query-params"

const VALUELESS_OPERATORS: readonly FilterOperator[] = ["is null", "is not null"]

export function TableEditorToolbar({
  schema,
  table,
  schemas,
  tables,
  columns,
  onSchemaChange,
  onTableChange,
  selectedCount,
  onDeleteClick,
}: {
  schema: string
  table: string
  schemas?: SchemaInfo[]
  tables?: TableInfo[]
  columns?: ColumnInfo[]
  onSchemaChange: (schema: string) => void
  onTableChange: (table: string) => void
  selectedCount: number
  onDeleteClick: () => void
}) {
  const {
    whereColumn,
    whereOperator,
    whereValue,
    orderColumn,
    orderDirection,
    limitInput,
    offsetInput,
    setWhereColumn,
    setWhereOperator,
    setWhereValue,
    setOrderColumn,
    setOrderDirection,
    setLimit,
    setOffset,
  } = useTableQueryParams(columns)

  if (selectedCount > 0) {
    return (
      <div className="flex shrink-0 items-center gap-2 px-4 py-2 font-mono text-xs">
        <Button variant="destructive" size="sm" onClick={onDeleteClick}>
          <Trash2Icon />
          Delete ({selectedCount})
        </Button>
      </div>
    )
  }

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-1.5 px-4 py-2 font-mono text-xs">
      <span className="text-muted-foreground">select * from</span>
      <Select
        value={schema === "" ? null : schema}
        onValueChange={(next) => onSchemaChange(next ?? "")}
      >
        <SelectTrigger size="sm" aria-label="Schema">
          <SelectValue placeholder="schema" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {(schemas ?? []).map((candidate) => (
              <SelectItem key={candidate.name} value={candidate.name}>
                {candidate.name}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <span className="text-muted-foreground">.</span>
      <Select
        value={table === "" ? null : table}
        onValueChange={(next) => onTableChange(next ?? "")}
      >
        <SelectTrigger size="sm" aria-label="Table">
          <SelectValue placeholder="table" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {(tables ?? []).map((candidate) => (
              <SelectItem key={candidate.name} value={candidate.name}>
                {candidate.name}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>

      <span className="text-muted-foreground">where</span>
      <Select value={whereColumn} onValueChange={(next) => setWhereColumn(next ?? "")}>
        <SelectTrigger size="sm" aria-label="Filter column">
          <SelectValue placeholder="column" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectItem value="">column</SelectItem>
            {(columns ?? []).map((candidate) => (
              <SelectItem key={candidate.name} value={candidate.name}>
                {candidate.name}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      {whereColumn !== "" && (
        <Select
          value={whereOperator}
          onValueChange={(next) => setWhereOperator(next as FilterOperator)}
        >
          <SelectTrigger size="sm" aria-label="Filter operator">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {FILTER_OPERATORS.map((operator) => (
                <SelectItem key={operator} value={operator}>
                  {operator}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}
      {whereColumn !== "" && !VALUELESS_OPERATORS.includes(whereOperator) && (
        <Input
          className="h-7 w-32"
          placeholder="value"
          aria-label="Filter value"
          value={whereValue}
          onChange={(event) => setWhereValue(event.target.value)}
        />
      )}

      <span className="text-muted-foreground">order by</span>
      <Select value={orderColumn} onValueChange={(next) => setOrderColumn(next ?? "")}>
        <SelectTrigger size="sm" aria-label="Order by column">
          <SelectValue placeholder="column" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectItem value="">column</SelectItem>
            {(columns ?? []).map((candidate) => (
              <SelectItem key={candidate.name} value={candidate.name}>
                {candidate.name}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      {orderColumn !== "" && (
        <Select
          value={orderDirection}
          onValueChange={(next) => setOrderDirection(next as "asc" | "desc")}
        >
          <SelectTrigger size="sm" aria-label="Order direction">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="asc">asc</SelectItem>
              <SelectItem value="desc">desc</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      )}

      <span className="text-muted-foreground">limit</span>
      <Input
        className="h-7 w-16"
        type="number"
        min={1}
        placeholder="100"
        aria-label="Limit"
        value={limitInput}
        onChange={(event) => setLimit(event.target.value)}
      />
      <span className="text-muted-foreground">offset</span>
      <Input
        className="h-7 w-16"
        type="number"
        min={0}
        placeholder="0"
        aria-label="Offset"
        value={offsetInput}
        onChange={(event) => setOffset(event.target.value)}
      />

      {table !== "" && columns && columns.length > 0 && (
        <div className="ml-auto">
          <CreateRowDrawer schema={schema} table={table} columns={columns} />
        </div>
      )}
    </div>
  )
}
