import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { ForeignServerOptions } from "@/data/foreign-servers"
import { createForeignServerSql } from "@/lib/sql/foreign-server"
import { parseOptionsInput } from "@/lib/sql/utils"
import { toCreateForeignServerOptions } from "@/components/foreign-servers/foreign-server-sql"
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

const createForeignServerFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  wrapper: z.string().min(1, "Foreign data wrapper is required."),
  type: z.string(),
  version: z.string(),
  options: optionsInput,
})

export type CreateForeignServerFormValues = z.infer<
  typeof createForeignServerFormSchema
>

export function CreateForeignServerForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: ForeignServerOptions | undefined
  onSubmit: (values: CreateForeignServerFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateForeignServerFormValues>({
    resolver: zodResolver(createForeignServerFormSchema),
    defaultValues: {
      name: "",
      wrapper: "",
      type: "",
      version: "",
      options: "",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createForeignServerSql(toCreateForeignServerOptions(values))
  } catch {
    previewSql = "-- Enter a server name and pick a wrapper"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <TextField control={form.control} name="name" label="Name" />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            control={form.control}
            name="wrapper"
            label="Foreign data wrapper"
            placeholder="Select a wrapper"
            options={options?.wrappers}
            className="sm:col-span-2"
          />
          <TextField
            control={form.control}
            name="type"
            label="Type"
            placeholder="optional"
          />
          <TextField
            control={form.control}
            name="version"
            label="Version"
            placeholder="optional"
          />
          <TextareaField
            control={form.control}
            name="options"
            label="Options"
            placeholder={"host = localhost\nport = 5432\ndbname = app"}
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
