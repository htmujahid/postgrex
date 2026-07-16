import type { ColumnInfo } from "@/data/columns"
import { FILTER_OPERATORS, type FilterOperator } from "@/lib/sql/table"
import { useSearchParamState } from "@/hooks/use-search-param-state"

export const DEFAULT_TABLE_QUERY_LIMIT = 100

export function useTableQueryParams(columns?: ColumnInfo[]) {
  const [whereColumnParam, setWhereColumn] = useSearchParamState("where_column")
  const [whereOperatorParam, setWhereOperator] = useSearchParamState("where_op")
  const [whereValue, setWhereValue] = useSearchParamState("where_value")
  const [orderColumnParam, setOrderColumn] = useSearchParamState("order_column")
  const [orderDirectionParam, setOrderDirection] = useSearchParamState("order_dir")
  const [limitInput, setLimit] = useSearchParamState("limit")
  const [offsetInput, setOffset] = useSearchParamState("offset")

  const whereColumn =
    whereColumnParam && columns?.some((c) => c.name === whereColumnParam)
      ? whereColumnParam
      : ""
  const whereOperator: FilterOperator = (
    FILTER_OPERATORS as readonly string[]
  ).includes(whereOperatorParam)
    ? (whereOperatorParam as FilterOperator)
    : "="
  const orderColumn =
    orderColumnParam && columns?.some((c) => c.name === orderColumnParam)
      ? orderColumnParam
      : ""
  const orderDirection: "asc" | "desc" =
    orderDirectionParam === "desc" ? "desc" : "asc"

  const limit = limitInput === "" ? DEFAULT_TABLE_QUERY_LIMIT : Number(limitInput)
  const offset = offsetInput === "" ? 0 : Number(offsetInput)

  return {
    whereColumn,
    whereOperator,
    whereValue,
    orderColumn,
    orderDirection,
    limit,
    offset,
    limitInput,
    offsetInput,
    setWhereColumn,
    setWhereOperator,
    setWhereValue,
    setOrderColumn,
    setOrderDirection,
    setLimit,
    setOffset,
  }
}
