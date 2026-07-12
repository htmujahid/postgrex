import { useEffect, useState, type RefObject } from "react"

export function TerminalPrompt({
  prompt,
  history,
  disabled,
  onSubmit,
  inputRef,
}: {
  prompt: string
  history: string[]
  disabled: boolean
  onSubmit: (command: string) => void
  inputRef: RefObject<HTMLInputElement | null>
}) {
  const [value, setValue] = useState("")
  const [cursor, setCursor] = useState<number | null>(null)

  useEffect(() => {
    if (!disabled) inputRef.current?.focus()
  }, [disabled, inputRef])

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      if (!value.trim()) return
      onSubmit(value)
      setValue("")
      setCursor(null)
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      if (history.length === 0) return
      const next = cursor === null ? history.length - 1 : Math.max(0, cursor - 1)
      setCursor(next)
      setValue(history[next] ?? "")
    } else if (event.key === "ArrowDown") {
      event.preventDefault()
      if (cursor === null) return
      const next = cursor + 1
      if (next >= history.length) {
        setCursor(null)
        setValue("")
      } else {
        setCursor(next)
        setValue(history[next] ?? "")
      }
    }
  }

  return (
    <div className="flex items-center gap-2">
      <span className="shrink-0 text-muted-foreground">{prompt}</span>
      <input
        ref={inputRef}
        className="h-6 flex-1 border-none bg-transparent font-mono text-sm text-green-600 outline-none placeholder:text-muted-foreground/60 dark:text-green-400"
        placeholder={disabled ? "" : "Type SQL or \\? for help…"}
        value={value}
        disabled={disabled}
        autoFocus
        spellCheck={false}
        autoComplete="off"
        onChange={(event) => {
          setValue(event.target.value)
          setCursor(null)
        }}
        onKeyDown={handleKeyDown}
      />
    </div>
  )
}
