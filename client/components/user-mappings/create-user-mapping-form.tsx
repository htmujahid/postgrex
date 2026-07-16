import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { UserMappingOptions } from "@/data/user-mappings"
import { createUserMappingSql } from "@/lib/sql/user-mapping"
import { parseOptionsInput } from "@/lib/sql/utils"
import { toCreateUserMappingOptions } from "@/components/user-mappings/user-mapping-sql"
import { SelectField } from "@/components/form/select-field"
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
  { message: "Enter one key = value per line." },
)

const createUserMappingFormSchema = z.object({
  user: z.string().min(1, "User is required."),
  server: z.string().min(1, "Server is required."),
  options: optionsInput,
})

export type CreateUserMappingFormValues = z.infer<
  typeof createUserMappingFormSchema
>

const specialUsers = [{ name: "PUBLIC" }, { name: "CURRENT_USER" }]

export function CreateUserMappingForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: UserMappingOptions | undefined
  onSubmit: (values: CreateUserMappingFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateUserMappingFormValues>({
    resolver: zodResolver(createUserMappingFormSchema),
    defaultValues: {
      user: "",
      server: "",
      options: "",
    },
  })

  const userOptions = [...specialUsers, ...(options?.roles ?? [])]

  const values = form.watch()
  let previewSql: string
  try {
    previewSql = createUserMappingSql(toCreateUserMappingOptions(values))
  } catch {
    previewSql = "-- Pick a user and a server"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            control={form.control}
            name="user"
            label="User"
            placeholder="Select a role…"
            options={userOptions}
          />
          <SelectField
            control={form.control}
            name="server"
            label="Server"
            placeholder="Select a foreign server…"
            options={options?.servers}
          />
          <TextareaField
            control={form.control}
            name="options"
            label="Options"
            placeholder={"user = remote\npassword = secret"}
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
