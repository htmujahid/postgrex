import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type {
  ForeignDataWrapperInfo,
  ForeignDataWrapperOptions,
} from "@/data/foreign-data-wrappers"
import { alterForeignDataWrapperSql } from "@/lib/sql/foreign-data-wrapper"
import {
  formatOptionsInput,
  parseCatalogOptions,
  parseOptionsInput,
} from "@/lib/sql/utils"
import { toAlterForeignDataWrapperChanges } from "@/components/foreign-data-wrappers/foreign-data-wrapper-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { TextareaField } from "@/components/form/textarea-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const optionsInput = z.string().refine(
  (value) => {
    try {
      parseOptionsInput(value)
      return true
    } catch {
      return false
    }
  },
  { message: "One key = value per line." },
)

const alterForeignDataWrapperFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  owner: z.string(),
  options: optionsInput,
})

export type AlterForeignDataWrapperFormValues = z.infer<
  typeof alterForeignDataWrapperFormSchema
>

export function AlterForeignDataWrapperForm({
  wrapper,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  wrapper: ForeignDataWrapperInfo
  options: ForeignDataWrapperOptions | undefined
  onSubmit: (values: AlterForeignDataWrapperFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterForeignDataWrapperFormValues>({
    resolver: zodResolver(alterForeignDataWrapperFormSchema),
    defaultValues: {
      name: wrapper.name,
      owner: wrapper.owner,
      options: formatOptionsInput(parseCatalogOptions(wrapper.options)),
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterForeignDataWrapperSql(
      toAlterForeignDataWrapperChanges(wrapper, values),
    )
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter a wrapper name"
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
            placeholder={wrapper.owner}
            options={options?.roles}
            className="sm:col-span-2"
          />
          <TextareaField
            control={form.control}
            name="options"
            label="Options"
            placeholder={"debug = true\nlibrary = /path/to/lib"}
            rows={4}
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
