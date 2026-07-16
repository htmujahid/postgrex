import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { AccessMethodOptions } from "@/data/access-methods"
import { createAccessMethodSql } from "@/lib/sql/access-method"
import { toCreateAccessMethodOptions } from "@/components/access-methods/access-method-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createAccessMethodFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  type: z.enum(["table", "index"]),
  handler: z.string().min(1, "Handler is required."),
})

export type CreateAccessMethodFormValues = z.infer<
  typeof createAccessMethodFormSchema
>

const accessMethodTypes = [{ name: "table" }, { name: "index" }]

export function CreateAccessMethodForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: AccessMethodOptions | undefined
  onSubmit: (values: CreateAccessMethodFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateAccessMethodFormValues>({
    resolver: zodResolver(createAccessMethodFormSchema),
    defaultValues: {
      name: "",
      type: "index",
      handler: "",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createAccessMethodSql(toCreateAccessMethodOptions(values))
  } catch {
    previewSql = "-- Enter a name and pick a handler"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <TextField control={form.control} name="name" label="Name" />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            control={form.control}
            name="type"
            label="Type"
            placeholder="index"
            options={accessMethodTypes}
          />
          <SelectField
            control={form.control}
            name="handler"
            label="Handler"
            placeholder="Select a handler function"
            options={options?.handlers}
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
