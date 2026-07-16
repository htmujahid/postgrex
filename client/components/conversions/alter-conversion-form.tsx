import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { ConversionInfo, ConversionOptions } from "@/data/conversions"
import { alterConversionSql } from "@/lib/sql/conversion"
import { toAlterConversionChanges } from "@/components/conversions/conversion-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterConversionFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  schema: z.string().min(1, "Schema is required."),
  owner: z.string(),
})

export type AlterConversionFormValues = z.infer<
  typeof alterConversionFormSchema
>

export function AlterConversionForm({
  conversion,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  conversion: ConversionInfo
  options: ConversionOptions | undefined
  onSubmit: (values: AlterConversionFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterConversionFormValues>({
    resolver: zodResolver(alterConversionFormSchema),
    defaultValues: {
      name: conversion.name,
      schema: conversion.schema,
      owner: conversion.owner,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterConversionSql(
      toAlterConversionChanges(conversion, values),
    )
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter a conversion name"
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
            placeholder={conversion.schema}
            options={options?.schemas}
          />
          <SelectField
            control={form.control}
            name="owner"
            label="Owner"
            placeholder={conversion.owner}
            options={options?.roles}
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
