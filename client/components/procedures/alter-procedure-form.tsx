import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { ProcedureInfo, ProcedureOptions } from "@/data/procedures"
import { alterProcedureSql } from "@/lib/sql/procedure"
import { toAlterProcedureChanges } from "@/components/procedures/procedure-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterProcedureFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  owner: z.string(),
  schema: z.string(),
  security: z.enum(["invoker", "definer"]),
})

const securities = [{ name: "invoker" }, { name: "definer" }]

export type AlterProcedureFormValues = z.infer<typeof alterProcedureFormSchema>

export function AlterProcedureForm({
  procedure,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  procedure: ProcedureInfo
  options: ProcedureOptions | undefined
  onSubmit: (values: AlterProcedureFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterProcedureFormValues>({
    resolver: zodResolver(alterProcedureFormSchema),
    defaultValues: {
      name: procedure.name,
      owner: procedure.owner,
      schema: procedure.schema,
      security: procedure.securityDefiner ? "definer" : "invoker",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterProcedureSql(
      toAlterProcedureChanges(procedure, values),
    )
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter a procedure name"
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
            placeholder={procedure.owner}
            options={options?.roles}
          />
          <SelectField
            control={form.control}
            name="schema"
            label="Schema"
            placeholder={procedure.schema}
            options={options?.schemas}
          />
          <SelectField
            control={form.control}
            name="security"
            label="Security"
            placeholder={procedure.securityDefiner ? "definer" : "invoker"}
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
