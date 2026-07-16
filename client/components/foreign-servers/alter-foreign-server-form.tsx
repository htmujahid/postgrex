import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type {
  ForeignServerInfo,
  ForeignServerOptions,
} from "@/data/foreign-servers"
import { alterForeignServerSql } from "@/lib/sql/foreign-server"
import {
  formatOptionsInput,
  parseCatalogOptions,
  parseOptionsInput,
} from "@/lib/sql/utils"
import { toAlterForeignServerChanges } from "@/components/foreign-servers/foreign-server-sql"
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

const alterForeignServerFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  owner: z.string(),
  version: z.string(),
  options: optionsInput,
})

export type AlterForeignServerFormValues = z.infer<
  typeof alterForeignServerFormSchema
>

export function AlterForeignServerForm({
  server,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  server: ForeignServerInfo
  options: ForeignServerOptions | undefined
  onSubmit: (values: AlterForeignServerFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterForeignServerFormValues>({
    resolver: zodResolver(alterForeignServerFormSchema),
    defaultValues: {
      name: server.name,
      owner: server.owner,
      version: server.version ?? "",
      options: formatOptionsInput(parseCatalogOptions(server.options)),
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterForeignServerSql(
      toAlterForeignServerChanges(server, values),
    )
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter a server name"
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
            placeholder={server.owner}
            options={options?.roles}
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
