import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { UserMappingInfo } from "@/data/user-mappings"
import { alterUserMappingSql } from "@/lib/sql/user-mapping"
import {
  formatOptionsInput,
  parseCatalogOptions,
  parseOptionsInput,
} from "@/lib/sql/utils"
import { toAlterUserMappingChanges } from "@/components/user-mappings/user-mapping-sql"
import { TextareaField } from "@/components/form/textarea-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterUserMappingFormSchema = z.object({
  options: z.string().refine(
    (value) => {
      try {
        parseOptionsInput(value)
        return true
      } catch {
        return false
      }
    },
    { message: "Enter one key = value per line." },
  ),
})

export type AlterUserMappingFormValues = z.infer<
  typeof alterUserMappingFormSchema
>

export function AlterUserMappingForm({
  mapping,
  onSubmit,
  header,
  footer,
  className,
}: {
  mapping: UserMappingInfo
  onSubmit: (values: AlterUserMappingFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterUserMappingFormValues>({
    resolver: zodResolver(alterUserMappingFormSchema),
    defaultValues: {
      options: formatOptionsInput(parseCatalogOptions(mapping.options)),
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const statements = alterUserMappingSql(
      toAlterUserMappingChanges(mapping, values),
    )
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
  } catch {
    previewSql = "-- Enter one key = value per line"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <TextareaField
          control={form.control}
          name="options"
          label="Options"
          placeholder={"user = remote\npassword = secret"}
          rows={6}
        />
      </FieldGroup>
      <Field className="border-t p-4">
        <FieldTitle className="text-xs">SQL</FieldTitle>
        <SqlPreview sql={previewSql} className="h-32" />
      </Field>
      {footer}
    </form>
  )
}
