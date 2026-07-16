import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { ConversionOptions } from "@/data/conversions"
import { createConversionSql } from "@/lib/sql/conversion"
import { toCreateConversionOptions } from "@/components/conversions/conversion-sql"
import { SelectField } from "@/components/form/select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createConversionFormSchema = z.object({
  schema: z.string().min(1, "Schema is required."),
  name: z.string().min(1, "Name is required."),
  for_encoding: z.string().min(1, "Source encoding is required."),
  to_encoding: z.string().min(1, "Destination encoding is required."),
  function: z.string().min(1, "Function is required."),
  is_default: z.boolean(),
})

export type CreateConversionFormValues = z.infer<
  typeof createConversionFormSchema
>

export function CreateConversionForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: ConversionOptions | undefined
  onSubmit: (values: CreateConversionFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateConversionFormValues>({
    resolver: zodResolver(createConversionFormSchema),
    defaultValues: {
      schema: "public",
      name: "",
      for_encoding: "",
      to_encoding: "",
      function: "",
      is_default: false,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createConversionSql(toCreateConversionOptions(values))
  } catch {
    previewSql = "-- Enter a name, encodings and a conversion function"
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
            placeholder="public"
            options={options?.schemas}
            className="sm:col-span-2"
          />
          <SelectField
            control={form.control}
            name="for_encoding"
            label="Source encoding"
            placeholder="UTF8"
            options={options?.encodings}
          />
          <SelectField
            control={form.control}
            name="to_encoding"
            label="Destination encoding"
            placeholder="LATIN1"
            options={options?.encodings}
          />
          <TextField
            control={form.control}
            name="function"
            label="Function"
            placeholder="schema.function"
            className="sm:col-span-2"
          />
          <SwitchField
            control={form.control}
            name="is_default"
            label="Default conversion"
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
