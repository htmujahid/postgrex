import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { PolicyOptions } from "@/data/policies"
import { createPolicySql, policyCommands } from "@/lib/sql/policy"
import { toCreatePolicyOptions } from "@/components/policies/policy-sql"
import { MultiSelectField } from "@/components/form/multi-select-field"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { TextareaField } from "@/components/form/textarea-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createPolicyFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  table: z.string().min(1, "Table is required."),
  command: z.enum(policyCommands),
  type: z.enum(["permissive", "restrictive"]),
  roles: z.array(z.string()),
  using: z.string(),
  with_check: z.string(),
})

export type CreatePolicyFormValues = z.infer<typeof createPolicyFormSchema>

const commandOptions = policyCommands.map((command) => ({ name: command }))
const typeOptions = [{ name: "permissive" }, { name: "restrictive" }]

export function CreatePolicyForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: PolicyOptions | undefined
  onSubmit: (values: CreatePolicyFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreatePolicyFormValues>({
    resolver: zodResolver(createPolicyFormSchema),
    defaultValues: {
      name: "",
      table: "",
      command: "ALL",
      type: "permissive",
      roles: [],
      using: "",
      with_check: "",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createPolicySql(toCreatePolicyOptions(values))
  } catch {
    previewSql = "-- Enter a policy name and table"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <TextField control={form.control} name="name" label="Name" />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            control={form.control}
            name="table"
            label="Table"
            placeholder="Select a table…"
            options={options?.tables}
            className="sm:col-span-2"
          />
          <SelectField
            control={form.control}
            name="command"
            label="Command"
            placeholder="ALL"
            options={commandOptions}
          />
          <SelectField
            control={form.control}
            name="type"
            label="Type"
            placeholder="permissive"
            options={typeOptions}
          />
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
            placeholder="tenant_id = current_setting('app.tenant')::int"
            rows={3}
            className="sm:col-span-2"
          />
          <TextareaField
            control={form.control}
            name="with_check"
            label="With check"
            placeholder="expression applied to new rows"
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
