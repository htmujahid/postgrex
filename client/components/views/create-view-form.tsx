import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { ViewOptions } from "@/data/views"
import { createViewSql } from "@/lib/sql/view"
import { toCreateViewOptions } from "@/components/views/view-sql"
import { SelectField } from "@/components/form/select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { TextareaField } from "@/components/form/textarea-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createViewFormSchema = z.object({
  schema: z.string().min(1, "Schema is required."),
  name: z.string().min(1, "Name is required."),
  definition: z.string().min(1, "Definition is required."),
  or_replace: z.boolean(),
  security_invoker: z.boolean(),
})

export type CreateViewFormValues = z.infer<typeof createViewFormSchema>

export function CreateViewForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: ViewOptions | undefined
  onSubmit: (values: CreateViewFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateViewFormValues>({
    resolver: zodResolver(createViewFormSchema),
    defaultValues: {
      schema: "public",
      name: "",
      definition: "",
      or_replace: false,
      security_invoker: false,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createViewSql(toCreateViewOptions(values))
  } catch {
    previewSql = "-- Enter a view name and definition"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            control={form.control}
            name="schema"
            label="Schema"
            placeholder="public"
            options={options?.schemas}
          />
          <TextField control={form.control} name="name" label="Name" />
          <TextareaField
            control={form.control}
            name="definition"
            label="Definition"
            placeholder="SELECT …"
            rows={8}
            className="sm:col-span-2"
          />
          <SwitchField
            control={form.control}
            name="or_replace"
            label="Or replace"
          />
          <SwitchField
            control={form.control}
            name="security_invoker"
            label="Security invoker"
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
