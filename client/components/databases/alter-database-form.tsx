import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { DatabaseCreateOptions, DatabaseInfo } from "@/data/databases"
import { alterDatabaseSql } from "@/lib/sql/database"
import { toAlterDatabaseChanges } from "@/components/databases/database-sql"
import { SelectField } from "@/components/form/select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterDatabaseFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  owner: z.string(),
  tablespace: z.string(),
  connection_limit: z.string(),
  allow_connections: z.boolean(),
  is_template: z.boolean(),
  refresh_collation_version: z.boolean(),
})

export type AlterDatabaseFormValues = z.infer<typeof alterDatabaseFormSchema>

export function AlterDatabaseForm({
  database,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  database: DatabaseInfo
  options: DatabaseCreateOptions | undefined
  onSubmit: (values: AlterDatabaseFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterDatabaseFormValues>({
    resolver: zodResolver(alterDatabaseFormSchema),
    defaultValues: {
      name: database.name,
      owner: database.owner,
      tablespace: database.tablespace,
      connection_limit: String(database.connectionLimit),
      allow_connections: database.allowConnections,
      is_template: database.isTemplate,
      refresh_collation_version: false,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterDatabaseSql(toAlterDatabaseChanges(database, values))
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter a database name"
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
            placeholder={database.owner}
            options={options?.roles}
            className="sm:col-span-2"
          />
          <SelectField
            control={form.control}
            name="tablespace"
            label="Tablespace"
            placeholder={database.tablespace}
            options={options?.tablespaces}
          />
          <TextField
            control={form.control}
            name="connection_limit"
            label="Connection limit"
            type="number"
            min={-1}
          />
          <SwitchField
            control={form.control}
            name="allow_connections"
            label="Allow connections"
          />
          <SwitchField
            control={form.control}
            name="is_template"
            label="Is template"
          />
          <SwitchField
            control={form.control}
            name="refresh_collation_version"
            label="Refresh collation version"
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
