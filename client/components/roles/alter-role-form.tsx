import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import type { RoleInfo, RoleOptions } from "@/data/roles"
import { alterRoleSql } from "@/lib/sql/role"
import { toAlterRoleChanges } from "@/components/roles/role-sql"
import { MultiSelectField } from "@/components/form/multi-select-field"
import { SwitchField } from "@/components/form/switch-field"
import { TextField } from "@/components/form/text-field"
import { SqlPreview } from "@/components/query/sql-preview"
import { Field, FieldGroup, FieldTitle } from "@/components/ui/field"

const alterRoleFormSchema = z.object({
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

export type AlterRoleFormValues = z.infer<typeof alterRoleFormSchema>

export function AlterRoleForm({
  role,
  options,
  onSubmit,
  header,
  footer,
  className,
}: {
  role: RoleInfo
  options: RoleOptions | undefined
  onSubmit: (values: AlterRoleFormValues) => void
  header?: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  const form = useForm<AlterRoleFormValues>({
    resolver: zodResolver(alterRoleFormSchema),
    defaultValues: {
      name: role.name,
      password: "",
      valid_until: role.validUntil ?? "",
      connection_limit: String(role.connectionLimit),
      member_of: role.memberOf,
      login: role.login,
      superuser: role.superuser,
      createdb: role.createDb,
      createrole: role.createRole,
      inherit: role.inherit,
      replication: role.replication,
      bypassrls: role.bypassRls,
    },
  })

  const memberOfOptions = options?.roles.filter(
    (option) => option.name !== role.name,
  )

  const values = form.watch()
  let previewSql: string
  try {
    const changes = toAlterRoleChanges(role, values)
    if (changes.password) changes.password = "********"
    const statements = alterRoleSql(changes)
    previewSql = statements.length
      ? statements.map((statement) => `${statement};`).join("\n")
      : "-- No changes"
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
            placeholder="unchanged"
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
            options={memberOfOptions}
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
