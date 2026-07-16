import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { DatabaseCreateOptions } from "@/data/databases"
import { createDatabaseSql } from "@/lib/sql/database"
import { toCreateDatabaseOptions } from "@/components/databases/database-sql"
import { SelectField } from "@/components/form/select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createDatabaseFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  owner: z.string(),
  template: z.string(),
  encoding: z.string(),
  strategy: z.string(),
  tablespace: z.string(),
  locale: z.string(),
  lc_collate: z.string(),
  lc_ctype: z.string(),
  locale_provider: z.string(),
  builtin_locale: z.string(),
  icu_locale: z.string(),
  icu_rules: z.string(),
  collation_version: z.string(),
  connection_limit: z.string(),
  oid: z.string(),
  allow_connections: z.boolean(),
  is_template: z.boolean(),
})

export type CreateDatabaseFormValues = z.infer<typeof createDatabaseFormSchema>

export function CreateDatabaseForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: DatabaseCreateOptions | undefined
  onSubmit: (values: CreateDatabaseFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateDatabaseFormValues>({
    resolver: zodResolver(createDatabaseFormSchema),
    defaultValues: {
      name: "",
      owner: "",
      template: "",
      encoding: "",
      strategy: "",
      tablespace: "",
      locale: "",
      lc_collate: "",
      lc_ctype: "",
      locale_provider: "",
      builtin_locale: "",
      icu_locale: "",
      icu_rules: "",
      collation_version: "",
      connection_limit: "-1",
      oid: "",
      allow_connections: true,
      is_template: false,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createDatabaseSql(toCreateDatabaseOptions(values))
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
            placeholder="current user"
            options={options?.roles}
            className="sm:col-span-2"
          />
          <SelectField
            control={form.control}
            name="template"
            label="Template"
            placeholder="template1"
            options={options?.templates}
          />
          <SelectField
            control={form.control}
            name="encoding"
            label="Encoding"
            placeholder="template default"
            options={options?.encodings}
          />
          <TextField
            control={form.control}
            name="strategy"
            label="Strategy"
            placeholder="wal_log"
          />
          <SelectField
            control={form.control}
            name="tablespace"
            label="Tablespace"
            placeholder="template default"
            options={options?.tablespaces}
          />
          <TextField control={form.control} name="locale" label="Locale" />
          <TextField
            control={form.control}
            name="lc_collate"
            label="LC_COLLATE"
          />
          <TextField control={form.control} name="lc_ctype" label="LC_CTYPE" />
          <TextField
            control={form.control}
            name="locale_provider"
            label="Locale provider"
            placeholder="builtin, icu or libc"
          />
          <TextField
            control={form.control}
            name="builtin_locale"
            label="Builtin locale"
          />
          <TextField
            control={form.control}
            name="icu_locale"
            label="ICU locale"
          />
          <TextField
            control={form.control}
            name="icu_rules"
            label="ICU rules"
          />
          <TextField
            control={form.control}
            name="collation_version"
            label="Collation version"
          />
          <TextField
            control={form.control}
            name="connection_limit"
            label="Connection limit"
            type="number"
            min={-1}
          />
          <TextField
            control={form.control}
            name="oid"
            label="OID"
            type="number"
            min={1}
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
