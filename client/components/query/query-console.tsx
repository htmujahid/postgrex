import { useRef } from "react"
import { useMutation } from "@tanstack/react-query"

import { runQuery } from "@/data/query"
import { QueryResults } from "@/components/query/query-results"
import { QueryToolbar } from "@/components/query/query-toolbar"
import { SqlEditor } from "@/components/query/sql-editor"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"

const DEFAULT_SQL = "SELECT *\nFROM pg_stat_activity\nLIMIT 50;"

export function QueryConsole() {
  const mutation = useMutation({ mutationFn: runQuery })
  const sqlRef = useRef(DEFAULT_SQL)

  const run = () => {
    if (!sqlRef.current.trim() || mutation.isPending) return
    mutation.mutate(sqlRef.current)
  }

  const display = mutation.data?.results.findLast(
    (result) => result.columns.length > 0,
  )

  return (
    <>
      <QueryToolbar
        onRun={run}
        isRunning={mutation.isPending}
        exportable={display}
      />
      <ResizablePanelGroup orientation="vertical" className="flex-1">
        <ResizablePanel defaultSize={40} minSize={20}>
          <SqlEditor
            defaultValue={DEFAULT_SQL}
            onChange={(sql) => (sqlRef.current = sql)}
            onRun={run}
          />
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize={60} minSize={10}>
          <QueryResults
            data={mutation.data}
            display={display}
            error={mutation.error}
            isPending={mutation.isPending}
            isIdle={mutation.isIdle}
          />
        </ResizablePanel>
      </ResizablePanelGroup>
    </>
  )
}
