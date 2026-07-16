import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { PublicationOptions } from "@/data/publications"
import { createPublicationSql } from "@/lib/sql/publication"
import { toCreatePublicationOptions } from "@/components/publications/publication-sql"
import { MultiSelectField } from "@/components/form/multi-select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createPublicationFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  all_tables: z.boolean(),
  tables: z.array(z.string()),
  schemas: z.array(z.string()),
  inserts: z.boolean(),
  updates: z.boolean(),
  deletes: z.boolean(),
  truncates: z.boolean(),
  via_partition_root: z.boolean(),
})

export type CreatePublicationFormValues = z.infer<
  typeof createPublicationFormSchema
>

export function CreatePublicationForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: PublicationOptions | undefined
  onSubmit: (values: CreatePublicationFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreatePublicationFormValues>({
    resolver: zodResolver(createPublicationFormSchema),
    defaultValues: {
      name: "",
      all_tables: false,
      tables: [],
      schemas: [],
      inserts: true,
      updates: true,
      deletes: true,
      truncates: true,
      via_partition_root: false,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createPublicationSql(toCreatePublicationOptions(values))
  } catch {
    previewSql = "-- Enter a publication name"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <TextField control={form.control} name="name" label="Name" />
        <div className="grid gap-4 sm:grid-cols-2">
          <SwitchField
            control={form.control}
            name="all_tables"
            label="All tables"
          />
          <SwitchField
            control={form.control}
            name="via_partition_root"
            label="Publish via partition root"
          />
          {!values.all_tables && (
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
