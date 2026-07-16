import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { TablespaceInfo, TablespaceOptions } from "@/data/tablespaces"
import { alterTablespaceSql } from "@/lib/sql/tablespace"
import {
  tablespaceParameterValues,
  toAlterTablespaceChanges,
} from "@/components/tablespaces/tablespace-sql"
import { SelectField } from "@/components/form/select-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const numeric = z
  .string()
  .refine((value) => value === "" || Number.isFinite(Number(value)), {
    message: "Must be a number.",
  })

const alterTablespaceFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  owner: z.string(),
  seq_page_cost: numeric,
  random_page_cost: numeric,
  effective_io_concurrency: numeric,
  maintenance_io_concurrency: numeric,
})

export type AlterTablespaceFormValues = z.infer<
  typeof alterTablespaceFormSchema
>

export function AlterTablespaceForm({
  tablespace,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  tablespace: TablespaceInfo
  options: TablespaceOptions | undefined
  onSubmit: (values: AlterTablespaceFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const parameters = tablespaceParameterValues(tablespace)
  const form = useForm<AlterTablespaceFormValues>({
    resolver: zodResolver(alterTablespaceFormSchema),
    defaultValues: {
      name: tablespace.name,
      owner: tablespace.owner,
      seq_page_cost: parameters.seq_page_cost ?? "",
      random_page_cost: parameters.random_page_cost ?? "",
      effective_io_concurrency: parameters.effective_io_concurrency ?? "",
      maintenance_io_concurrency: parameters.maintenance_io_concurrency ?? "",
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterTablespaceSql(
      toAlterTablespaceChanges(tablespace, values),
    )
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter a tablespace name"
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
            placeholder={tablespace.owner}
            options={options?.roles}
            className="sm:col-span-2"
          />
          <TextField
            control={form.control}
            name="seq_page_cost"
            label="seq_page_cost"
            placeholder="cluster default"
          />
          <TextField
            control={form.control}
            name="random_page_cost"
            label="random_page_cost"
            placeholder="cluster default"
          />
          <TextField
            control={form.control}
            name="effective_io_concurrency"
            label="effective_io_concurrency"
            placeholder="cluster default"
          />
          <TextField
            control={form.control}
            name="maintenance_io_concurrency"
            label="maintenance_io_concurrency"
            placeholder="cluster default"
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
