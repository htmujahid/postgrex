import { useEffect, useMemo, useState } from "react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts"

import type { StatementResult } from "@/data/query"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type ChartType = "bar" | "line" | "area"

function isNumeric(value: unknown) {
  if (typeof value === "number") return Number.isFinite(value)
  if (typeof value === "string" && value.trim() !== "")
    return Number.isFinite(Number(value))
  return false
}

function toChartValue(value: unknown) {
  if (value === null || value === undefined) return null
  if (typeof value === "number") return value
  if (typeof value === "string" && value.trim() !== "" && isNumeric(value))
    return Number(value)
  return String(value)
}

function getNumericColumnIndexes(result: StatementResult) {
  return result.columns
    .map((_, index) => index)
    .filter((index) => {
      const values = result.rows
        .map((row) => row[index])
        .filter((value) => value !== null && value !== undefined)
      return values.length > 0 && values.every(isNumeric)
    })
}

export function hasChartableData(result: StatementResult) {
  return result.rows.length > 0 && getNumericColumnIndexes(result).length > 0
}

export function ResultsChart({ result }: { result: StatementResult }) {
  const numericIndexes = useMemo(
    () => getNumericColumnIndexes(result),
    [result]
  )

  const [chartType, setChartType] = useState<ChartType>("bar")
  const [xIndex, setXIndex] = useState(0)
  const [yIndex, setYIndex] = useState(
    numericIndexes.find((index) => index !== 0) ?? numericIndexes[0]
  )

  useEffect(() => {
    setXIndex(0)
    setYIndex(numericIndexes.find((index) => index !== 0) ?? numericIndexes[0])
  }, [result, numericIndexes])

  const chartData = useMemo(
    () =>
      result.rows.map((row) =>
        Object.fromEntries(
          result.columns.map((_, index) => [`col${index}`, toChartValue(row[index])])
        )
      ),
    [result]
  )

  const xKey = `col${xIndex}`
  const yKey = `col${yIndex}`

  const chartConfig = {
    [yKey]: {
      label: result.columns[yIndex] ?? "value",
      color: "var(--chart-1)",
    },
  } satisfies ChartConfig

  const color = `var(--color-${yKey})`

  const chartTypeItems = { bar: "Bar", line: "Line", area: "Area" }
  const xAxisItems = Object.fromEntries(
    result.columns.map((column, index) => [String(index), column])
  )
  const yAxisItems = Object.fromEntries(
    numericIndexes.map((index) => [String(index), result.columns[index]])
  )

  const axes = (
    <>
      <CartesianGrid vertical={false} />
      <XAxis dataKey={xKey} tickLine={false} axisLine={false} tickMargin={8} />
      <YAxis tickLine={false} axisLine={false} tickMargin={8} width={48} />
      <ChartTooltip content={<ChartTooltipContent />} />
    </>
  )

  return (
    <div className="flex h-full flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Select
          items={chartTypeItems}
          value={chartType}
          onValueChange={(value) => setChartType(value as ChartType)}
        >
          <SelectTrigger size="sm">
            <SelectValue placeholder="Chart type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="bar">Bar</SelectItem>
            <SelectItem value="line">Line</SelectItem>
            <SelectItem value="area">Area</SelectItem>
          </SelectContent>
        </Select>
        <Select
          items={xAxisItems}
          value={String(xIndex)}
          onValueChange={(value) => setXIndex(Number(value))}
        >
          <SelectTrigger size="sm">
            <SelectValue placeholder="X axis" />
          </SelectTrigger>
          <SelectContent>
            {result.columns.map((column, index) => (
              <SelectItem key={index} value={String(index)}>
                {column}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          items={yAxisItems}
          value={String(yIndex)}
          onValueChange={(value) => setYIndex(Number(value))}
        >
          <SelectTrigger size="sm">
            <SelectValue placeholder="Y axis" />
          </SelectTrigger>
          <SelectContent>
            {numericIndexes.map((index) => (
              <SelectItem key={index} value={String(index)}>
                {result.columns[index]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <ChartContainer config={chartConfig} className="min-h-[320px] w-full flex-1">
        {chartType === "line" ? (
          <LineChart data={chartData} accessibilityLayer>
            {axes}
            <Line dataKey={yKey} stroke={color} strokeWidth={2} dot={false} />
          </LineChart>
        ) : chartType === "area" ? (
          <AreaChart data={chartData} accessibilityLayer>
            {axes}
            <Area dataKey={yKey} stroke={color} fill={color} fillOpacity={0.25} />
          </AreaChart>
        ) : (
          <BarChart data={chartData} accessibilityLayer>
            {axes}
            <Bar dataKey={yKey} fill={color} radius={4} />
          </BarChart>
        )}
      </ChartContainer>
    </div>
  )
}
