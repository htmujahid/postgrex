import Editor from "@monaco-editor/react"

import {
  defineThemes,
  useMonacoTheme,
} from "@/components/query/monaco-theme"
import { cn } from "@/lib/utils"

export function SqlPreview({
  sql,
  className,
}: {
  sql: string
  className?: string
}) {
  const theme = useMonacoTheme()

  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-none border border-input bg-transparent py-1 transition-colors dark:bg-input/30",
        className,
      )}
    >
      <Editor
        language="sql"
        theme={`${theme}-embedded`}
        value={sql}
        beforeMount={defineThemes}
        options={{
          readOnly: true,
          domReadOnly: true,
          minimap: { enabled: false },
          fontSize: 12,
          fontFamily: "'JetBrains Mono Variable', monospace",
          lineNumbers: "off",
          folding: false,
          glyphMargin: false,
          lineDecorationsWidth: 0,
          renderLineHighlight: "none",
          overviewRulerLanes: 0,
          hideCursorInOverviewRuler: true,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          wordWrap: "on",
          contextmenu: false,
          scrollbar: { alwaysConsumeMouseWheel: false },
          padding: { top: 4, bottom: 4 },
        }}
      />
    </div>
  )
}
