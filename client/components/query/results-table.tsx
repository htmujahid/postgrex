import type { StatementResult } from "@/data/query"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const HEAD = "text-xs tracking-wider text-muted-foreground uppercase"

export function formatCell(value: unknown) {
  if (value === null || value === undefined) {
    return <span className="text-muted-foreground/60 italic">NULL</span>
  }
  if (typeof value === "object") return JSON.stringify(value)
  return String(value)
}

export function ResultsTable({ result }: { result: StatementResult }) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className={HEAD}>#</TableHead>
          {result.columns.map((column, i) => (
            <TableHead key={`${column}-${i}`} className={HEAD}>
              {column}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {result.rows.map((row, rowIndex) => (
          <TableRow key={rowIndex}>
            <TableCell className="text-muted-foreground tabular-nums">
              {rowIndex + 1}
            </TableCell>
            {row.map((value, cellIndex) => (
              <TableCell
                key={cellIndex}
                className="max-w-80 truncate font-mono"
              >
                {formatCell(value)}
              </TableCell>
            ))}
          </TableRow>
        ))}
        {result.rows.length === 0 && (
          <TableRow>
            <TableCell
              colSpan={result.columns.length + 1}
              className="py-8 text-center text-muted-foreground"
            >
              Query returned no rows.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  )
}
