import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export function StatTile({
  label,
  value,
  delta,
  deltaIsGood = true,
  detail,
}: {
  label: string
  value: string
  delta?: string
  deltaIsGood?: boolean
  detail?: string
}) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-2xl">{value}</CardTitle>
        {(delta || detail) && (
          <div className="flex items-center gap-2 text-xs">
            {delta && (
              <span
                className={
                  deltaIsGood
                    ? "font-medium text-[#006300] dark:text-[#0ca30c]"
                    : "font-medium text-destructive"
                }
              >
                {delta}
              </span>
            )}
            {detail && <span className="text-muted-foreground">{detail}</span>}
          </div>
        )}
      </CardHeader>
    </Card>
  )
}
