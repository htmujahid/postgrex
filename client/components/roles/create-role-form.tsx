import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { RoleOptions } from "@/data/roles"
import { createRoleSql } from "@/lib/sql/role"
import { toCreateRoleOptions } from "@/components/roles/role-sql"
import { MultiSelectField } from "@/components/form/multi-select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const createRoleFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  password: z.string(),
  valid_until: z.string(),
  connection_limit: z.string(),
  member_of: z.array(z.string()),
  login: z.boolean(),
  superuser: z.boolean(),
  createdb: z.boolean(),
  createrole: z.boolean(),
  inherit: z.boolean(),
  replication: z.boolean(),
  bypassrls: z.boolean(),
})

export type CreateRoleFormValues = z.infer<typeof createRoleFormSchema>

export function CreateRoleForm({
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  options: RoleOptions | undefined
  onSubmit: (values: CreateRoleFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<CreateRoleFormValues>({
    resolver: zodResolver(createRoleFormSchema),
    defaultValues: {
      name: "",
      password: "",
      valid_until: "",
      connection_limit: "-1",
      member_of: [],
      login: false,
      superuser: false,
      createdb: false,
      createrole: false,
      inherit: true,
      replication: false,
      bypassrls: false,
    },
  })

  const values = form.watch()
  let previewSql: string
  try {
    const previewOptions = toCreateRoleOptions(values)
    if (previewOptions.password) previewOptions.password = "********"
    previewSql = createRoleSql(previewOptions)
  } catch {
    previewSql = "-- Enter a role name"
  }

  return (
    <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
      {header}
      <FieldGroup className="gap-4 overflow-y-auto p-4">
        <TextField control={form.control} name="name" label="Name" />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            control={form.control}
            name="password"
            label="Password"
            type="password"
            placeholder="no password"
          />
          <TextField
            control={form.control}
            name="valid_until"
            label="Valid until"
            placeholder="infinity"
          />
          <TextField
            control={form.control}
            name="connection_limit"
            label="Connection limit"
            type="number"
            min={-1}
          />
          <MultiSelectField
            control={form.control}
            name="member_of"
            label="Member of"
            placeholder="Select roles…"
            options={options?.roles}
            className="sm:col-span-2"
          />
          <SwitchField control={form.control} name="login" label="Can login" />
          <SwitchField
            control={form.control}
            name="superuser"
            label="Superuser"
          />
          <SwitchField
            control={form.control}
            name="createdb"
            label="Create databases"
          />
          <SwitchField
            control={form.control}
            name="createrole"
            label="Create roles"
          />
          <SwitchField
            control={form.control}
            name="inherit"
            label="Inherit privileges"
          />
          <SwitchField
            control={form.control}
            name="replication"
            label="Replication"
          />
          <SwitchField
            control={form.control}
            name="bypassrls"
            label="Bypass RLS"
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
