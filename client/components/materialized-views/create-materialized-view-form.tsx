import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { MaterializedViewOptions } from "@/data/materialized-views"
import { createMaterializedViewSql } from "@/lib/sql/materialized-view"
import { toCreateMaterializedViewOptions } from "@/components/materialized-views/materialized-view-sql"
import { SelectField } from "@/components/form/select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { TextareaField } from "@/components/form/textarea-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createMaterializedViewFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  schema: z.string(),
  definition: z.string().min(1, "Definition is required."),
  with_data: z.boolean(),
})

export type CreateMaterializedViewFormValues = z.infer<
  typeof createMaterializedViewFormSchema
>

export function CreateMaterializedViewForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: MaterializedViewOptions | undefined
  onSubmit: (values: CreateMaterializedViewFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateMaterializedViewFormValues>({
    resolver: zodResolver(createMaterializedViewFormSchema),
    defaultValues: {
      name: "",
      schema: "",
      definition: "",
      with_data: true,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createMaterializedViewSql(
      toCreateMaterializedViewOptions(values),
    )
  } catch {
    previewSql = "-- Enter a name and a definition"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <TextField control={form.control} name="name" label="Name" />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            control={form.control}
            name="schema"
            label="Schema"
            placeholder="default schema"
            options={options?.schemas}
          />
          <SwitchField
            control={form.control}
            name="with_data"
            label="With data"
          />
          <TextareaField
            control={form.control}
            name="definition"
            label="Definition"
            placeholder="SELECT …"
            rows={8}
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
