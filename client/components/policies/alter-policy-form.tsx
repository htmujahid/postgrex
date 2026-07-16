import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { PolicyInfo, PolicyOptions } from "@/data/policies"
import { alterPolicySql } from "@/lib/sql/policy"
import { toAlterPolicyChanges } from "@/components/policies/policy-sql"
import { MultiSelectField } from "@/components/form/multi-select-field"
import { TextField } from "@/components/form/text-field"
import { TextareaField } from "@/components/form/textarea-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterPolicyFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  roles: z.array(z.string()),
  using: z.string(),
  with_check: z.string(),
})

export type AlterPolicyFormValues = z.infer<typeof alterPolicyFormSchema>

export function AlterPolicyForm({
  policy,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  policy: PolicyInfo
  options: PolicyOptions | undefined
  onSubmit: (values: AlterPolicyFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterPolicyFormValues>({
    resolver: zodResolver(alterPolicyFormSchema),
    defaultValues: {
      name: policy.name,
      roles: policy.roles,
      using: policy.using ?? "",
      with_check: policy.withCheck ?? "",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterPolicySql(toAlterPolicyChanges(policy, values))
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter a policy name"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <TextField control={form.control} name="name" label="Name" />
        <div className="grid gap-4 sm:grid-cols-2">
          <MultiSelectField
            control={form.control}
            name="roles"
            label="Roles"
            placeholder="All roles (PUBLIC)"
            options={options?.roles}
            className="sm:col-span-2"
          />
          <TextareaField
            control={form.control}
            name="using"
            label="Using"
            placeholder={policy.using ?? "expression"}
            rows={3}
            className="sm:col-span-2"
          />
          <TextareaField
            control={form.control}
            name="with_check"
            label="With check"
            placeholder={policy.withCheck ?? "expression applied to new rows"}
            rows={3}
            className="sm:col-span-2"
          />
        </div>
      </FieldGroup>
      <Field className="border-t p-4">
        <FieldTitle className="text-xs">SQL</FieldTitle>
        <SqlPreview sql={previewSql} className="h-32" />
      </Field>
      {footer}
    </form>
  )
}
