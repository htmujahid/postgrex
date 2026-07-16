import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { RuleInfo } from "@/data/rules"
import { alterRuleSql } from "@/lib/sql/rule"
import { toAlterRuleChanges } from "@/components/rules/rule-sql"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterRuleFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
})

export type AlterRuleFormValues = z.infer<typeof alterRuleFormSchema>

export function AlterRuleForm({
  rule,
  onSubmit,
  header,
  footer,
  className,
}: {
  rule: RuleInfo
  onSubmit: (values: AlterRuleFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterRuleFormValues>({
    resolver: zodResolver(alterRuleFormSchema),
    defaultValues: {
      name: rule.name,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterRuleSql(toAlterRuleChanges(rule, values))
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter a rule name"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <TextField control={form.control} name="name" label="Name" />
      </FieldGroup>
      <Field className="border-t p-4">
        <FieldTitle className="text-xs">SQL</FieldTitle>
        <SqlPreview sql={previewSql} className="h-32" />
      </Field>
      {footer}
    </form>
  )
}
