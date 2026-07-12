import { useEffect, useRef, useState } from "react"
import { useMutation, useQuery } from "@tanstack/react-query"

import { connectionQuery } from "@/data/connection"
import { runQuery } from "@/data/query"
import { ApiError } from "@/lib/api"
import {
  HELP_TEXT,
  META_SQL,
} from "@/components/terminal/meta-commands"
import {
  TerminalEntryLine,
  type TerminalEntry,
} from "@/components/terminal/terminal-entry"
import { TerminalPrompt } from "@/components/terminal/terminal-prompt"
import { TerminalToolbar } from "@/components/terminal/terminal-toolbar"

export function TerminalConsole() {
  const { data: connection } = useQuery(connectionQuery)
  const mutation = useMutation({ mutationFn: runQuery })

  const [entries, setEntries] = useState<TerminalEntry[]>([])
  const [history, setHistory] = useState<string[]>([])
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const prompt = `${connection?.database ?? "postgres"}=#`

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight })
  }, [entries])

  const push = (entry: TerminalEntry) =>
    setEntries((prev) => [...prev, entry])
  const replaceLast = (entry: TerminalEntry) =>
    setEntries((prev) => [...prev.slice(0, -1), entry])

  const submit = (command: string) => {
    const trimmed = command.trim()
    setHistory((prev) =>
      prev.at(-1) === trimmed ? prev : [...prev, trimmed],
    )

    if (trimmed === "clear" || trimmed === "\\clear") {
      setEntries([])
      return
    }
    if (trimmed === "\\?" || trimmed === "help") {
      push({ kind: "info", prompt, command: trimmed, text: HELP_TEXT })
      return
    }
    if (trimmed === "\\conninfo") {
      push({
        kind: "info",
        prompt,
        command: trimmed,
        text: connection
          ? `You are connected to database "${connection.database}" as user "${connection.user}" on host "${connection.host}" at port "${connection.port}".`
          : "Not connected.",
      })
      return
    }
    const meta = META_SQL[trimmed]
    if (!meta && trimmed.startsWith("\\")) {
      push({
        kind: "error",
        prompt,
        command: trimmed,
        message: `unsupported meta-command "${trimmed}" — try \\?`,
      })
      return
    }

    push({ kind: "pending", prompt, command: trimmed })
    mutation.mutate(meta ?? trimmed, {
      onSuccess: (data) =>
        replaceLast({ kind: "result", prompt, command: trimmed, data }),
      onError: (error) =>
        replaceLast({
          kind: "error",
          prompt,
          command: trimmed,
          message:
            error instanceof ApiError
              ? (error.detail ?? error.message)
              : error.message,
        }),
    })
  }

  return (
    <>
      <TerminalToolbar onClear={() => setEntries([])} />
      <div
        ref={scrollRef}
        className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto bg-background p-4 font-mono text-sm"
        onClick={() => {
          if (!window.getSelection()?.toString()) inputRef.current?.focus()
        }}
      >
        {entries.length === 0 && (
          <span className="text-muted-foreground">
            Type SQL and press Enter. \? lists the supported commands.
          </span>
        )}
        {entries.map((entry, i) => (
          <TerminalEntryLine key={i} entry={entry} />
        ))}
        <div className="mt-1">
          <TerminalPrompt
            prompt={prompt}
            history={history}
            disabled={mutation.isPending}
            onSubmit={submit}
            inputRef={inputRef}
          />
        </div>
      </div>
    </>
  )
}
