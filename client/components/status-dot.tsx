const STATUS_COLORS = {
  good: "#0ca30c",
  warning: "#fab219",
  serious: "#ec835a",
  critical: "#d03b3b",
  neutral: "#898781",
} as const

export type Status = keyof typeof STATUS_COLORS

export function StatusDot({ status }: { status: Status }) {
  return (
    <span
      aria-hidden
      className="size-2 shrink-0 rounded-full"
      style={{ backgroundColor: STATUS_COLORS[status] }}
    />
  )
}
