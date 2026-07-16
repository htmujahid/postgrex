import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { IndexInfo } from "@/data/indexes"
import { alterIndexSql } from "@/lib/sql/index"
import { toAlterIndexChanges } from "@/components/indexes/index-sql"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterIndexFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
})

export type AlterIndexFormValues = z.infer<typeof alterIndexFormSchema>

export function AlterIndexForm({
  index,
  onSubmit,
  header,
  footer,
  className,
}: {
  index: IndexInfo
  onSubmit: (values: AlterIndexFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterIndexFormValues>({
    resolver: zodResolver(alterIndexFormSchema),
    defaultValues: {
      name: index.name,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterIndexSql(toAlterIndexChanges(index, values))
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter an index name"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <TextField control={form.control} name="name" label="Name" />
      </FieldGroup>
      <Field className="border-t p-4">
        <FieldTitle className="text-xs">SQL</FieldTitle>
        <SqlPreview sql={previewSql} className="h-32" />
      </Field>
      {footer}
    </form>
  )
}
