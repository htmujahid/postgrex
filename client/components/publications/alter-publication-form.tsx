import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { PublicationInfo, PublicationOptions } from "@/data/publications"
import { alterPublicationSql } from "@/lib/sql/publication"
import { toAlterPublicationChanges } from "@/components/publications/publication-sql"
import { MultiSelectField } from "@/components/form/multi-select-field"
import { SelectField } from "@/components/form/select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterPublicationFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  owner: z.string(),
  tables: z.array(z.string()),
  schemas: z.array(z.string()),
  inserts: z.boolean(),
  updates: z.boolean(),
  deletes: z.boolean(),
  truncates: z.boolean(),
  via_partition_root: z.boolean(),
})

export type AlterPublicationFormValues = z.infer<
  typeof alterPublicationFormSchema
>

export function AlterPublicationForm({
  publication,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  publication: PublicationInfo
  options: PublicationOptions | undefined
  onSubmit: (values: AlterPublicationFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterPublicationFormValues>({
    resolver: zodResolver(alterPublicationFormSchema),
    defaultValues: {
      name: publication.name,
      owner: publication.owner,
      tables: publication.tables,
      schemas: publication.schemas,
      inserts: publication.inserts,
      updates: publication.updates,
      deletes: publication.deletes,
      truncates: publication.truncates,
      via_partition_root: publication.viaPartitionRoot,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterPublicationSql(
      toAlterPublicationChanges(publication, values),
    )
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter a publication name"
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
            placeholder={publication.owner}
            options={options?.roles}
            className="sm:col-span-2"
          />
          {!publication.allTables && (
            <>
              <MultiSelectField
                control={form.control}
                name="tables"
                label="Tables"
                placeholder="Select tables…"
                options={options?.tables}
                className="sm:col-span-2"
              />
              <MultiSelectField
                control={form.control}
                name="schemas"
                label="Tables in schemas"
                placeholder="Select schemas…"
                options={options?.schemas}
                className="sm:col-span-2"
              />
            </>
          )}
          <SwitchField
            control={form.control}
            name="inserts"
            label="Publish inserts"
          />
          <SwitchField
            control={form.control}
            name="updates"
            label="Publish updates"
          />
          <SwitchField
            control={form.control}
            name="deletes"
            label="Publish deletes"
          />
          <SwitchField
            control={form.control}
            name="truncates"
            label="Publish truncates"
          />
          <SwitchField
            control={form.control}
            name="via_partition_root"
            label="Publish via partition root"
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
