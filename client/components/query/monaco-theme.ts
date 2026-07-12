import type { BeforeMount } from "@monaco-editor/react"

import { useTheme } from "@/components/theme-provider"

export const defineThemes: BeforeMount = (monaco) => {
  monaco.editor.defineTheme("postgrex-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#09090b",
      "editor.lineHighlightBackground": "#18181b",
    },
  })
  monaco.editor.defineTheme("postgrex-light", {
    base: "vs",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#ffffff",
      "editor.lineHighlightBackground": "#f4f4f5",
    },
  })
  monaco.editor.defineTheme("postgrex-dark-embedded", {
    base: "vs-dark",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#00000000",
      "editor.lineHighlightBackground": "#00000000",
    },
  })
  monaco.editor.defineTheme("postgrex-light-embedded", {
    base: "vs",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#00000000",
      "editor.lineHighlightBackground": "#00000000",
    },
  })
}

export function useMonacoTheme() {
  const { theme } = useTheme()
  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)
  return isDark ? "postgrex-dark" : "postgrex-light"
}
