import { useRef } from "react"
import Editor, { type OnMount } from "@monaco-editor/react"

import {
  defineThemes,
  useMonacoTheme,
} from "@/components/query/monaco-theme"

export function SqlEditor({
  defaultValue,
  onChange,
  onRun,
}: {
  defaultValue: string
  onChange: (sql: string) => void
  onRun: () => void
}) {
  const theme = useMonacoTheme()

  const runRef = useRef(onRun)
  runRef.current = onRun

  const handleMount: OnMount = (editor, monaco) => {
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () =>
      runRef.current(),
    )
  }

  return (
    <Editor
      language="sql"
      theme={theme}
      defaultValue={defaultValue}
      onChange={(value) => onChange(value ?? "")}
      beforeMount={defineThemes}
      onMount={handleMount}
      options={{
        minimap: { enabled: false },
        fontSize: 13,
        scrollBeyondLastLine: false,
        automaticLayout: true,
        padding: { top: 12 },
      }}
    />
  )
}
