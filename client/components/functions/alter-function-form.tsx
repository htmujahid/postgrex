import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { FunctionInfo, FunctionOptions } from "@/data/functions"
import { alterFunctionSql } from "@/lib/sql/function"
import { toAlterFunctionChanges } from "@/components/functions/function-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterFunctionFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  owner: z.string(),
  schema: z.string(),
  security: z.enum(["invoker", "definer"]),
})

const securities = [{ name: "invoker" }, { name: "definer" }]

export type AlterFunctionFormValues = z.infer<typeof alterFunctionFormSchema>

export function AlterFunctionForm({
  fn,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  fn: FunctionInfo
  options: FunctionOptions | undefined
  onSubmit: (values: AlterFunctionFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterFunctionFormValues>({
    resolver: zodResolver(alterFunctionFormSchema),
    defaultValues: {
      name: fn.name,
      owner: fn.owner,
      schema: fn.schema,
      security: fn.securityDefiner ? "definer" : "invoker",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterFunctionSql(toAlterFunctionChanges(fn, values))
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter a function name"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <TextField control={form.control} name="name" label="Name" />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            control={form.control}
            name="owner"
            label="Owner"
            placeholder={fn.owner}
            options={options?.roles}
          />
          <SelectField
            control={form.control}
            name="schema"
            label="Schema"
            placeholder={fn.schema}
            options={options?.schemas}
          />
          <SelectField
            control={form.control}
            name="security"
            label="Security"
            placeholder={fn.securityDefiner ? "definer" : "invoker"}
            options={securities}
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
